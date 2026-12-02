// Server side of player raids. The server picks opponents, keeps the shields and cooldowns, replays every attack
// with the same engine the browser uses, and is the only thing that moves loot and damage between villages.
const crypto = require('node:crypto');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { validateVillage } = require('./village.cjs');

let engine;
const load = () => engine || (engine = import(pathToFileURL(path.join(__dirname, '..', 'js', 'pvp.js')).href));

const BEGIN_GRACE_MS = 60000, ACTIVE_LIMIT_MS = 8 * 60000, LOG_MS = 7 * 24 * 3600000;
const clone = x => JSON.parse(JSON.stringify(x));
const LIVE = new Set(['countdown', 'active']);
// A raid marked as cleared still shows in the log but no longer causes a shield or a wait.
const counting = history => history.filter(r => !r.data.waitsCleared);
const cleanActions =list => Array.isArray(list) ? list.slice(0, 600).filter(a => Array.isArray(a) && a.length >= 2 && a.length <= 5 && a.every(v => typeof v === 'string' ? v.length < 12 : Number.isFinite(v))) : [];

// Villages saved before these checks existed may still be malformed: they are left out rather than trusted.
const usable = state => { try { return !!validateVillage(state); } catch { return false; } };
const face = state => Number.isInteger(state.avatar) ? state.avatar : 1;

function createRaids({ store, now = () => Date.now() }) {
  const settling = new Map();

  // Change a stored village and bump its raid counter, so an out-of-date browser can never save over the result.
  // The village remembers which raids it has taken, so settling one again after a restart changes nothing.
  // `previous` is the saved copy the change was made to: a browser may only repeat the change on that same copy.
  async function settleVillage(userId, raidId, change) {
    for (let attempt = 0; attempt < 5; attempt++) {
      const v = await store.getVillage(userId); if (!v) return null;
      const done = (v.state.raidsSettled || []).find(e => e.id === raidId);
      if (done) return { raidSeq: done.raidSeq, previous: done.previous, updatedAt: v.updatedAt };
      const state = clone(v.state);
      try { change(state); } catch (e) { console.error('raid settlement', e.message); return null; }
      state.raidSeq = (state.raidSeq || 0) + 1; state.savedAt = state.savedAt || now();
      state.raidsSettled = [...(state.raidsSettled || []), { id: raidId, raidSeq: state.raidSeq, previous: v.updatedAt }].slice(-20);
      const r = await store.putVillage(userId, state, v.updatedAt);
      if (!r.conflict) return { raidSeq: state.raidSeq, previous: v.updatedAt, updatedAt: r.updatedAt };
    }
    throw new Error('village busy');
  }

  async function conclude(raid, actions) {
    if (settling.has(raid.id)) return settling.get(raid.id);
    const job = (async () => {
      const { replayRaid, limitLoot, applyToAttacker, applyToDefender } = await load();
      const fresh = await store.getRaid(raid.id); if (!fresh || fresh.status !== 'active') return fresh;
      const names = { attackerName: fresh.data.attackerName, defenderName: fresh.data.defenderName };
      const drop = async () => { fresh.status = 'cancelled'; fresh.endedAt = now(); fresh.data = names; await store.saveRaid(fresh); return fresh; };
      // The result is worked out once and written down before any village changes, so a restart part-way
      // through carries on with the same numbers.
      if (!fresh.data.result) {
        const list = cleanActions(actions), kept = fresh.data.actions || [];
        const used = list.length >= kept.length ? list : kept;
        const theirs = await store.getVillage(fresh.defenderId);
        let result;
        try {
          result = replayRaid({ attacker: fresh.data.attacker, defender: fresh.data.snapshot, taking: fresh.data.taking, seed: fresh.data.seed, actions: used });
          if (result && theirs) result = limitLoot(result, theirs.state);
        } catch (e) { console.error('raid replay', e.message); return drop(); }
        if (!result) return drop();
        fresh.data.result = result; fresh.data.actions = used; await store.saveRaid(fresh);
      }
      const result = fresh.data.result;
      const attacker = await settleVillage(fresh.attackerId, fresh.id, s => applyToAttacker(s, result));
      const defender = await settleVillage(fresh.defenderId, fresh.id, s => applyToDefender(s, result));
      fresh.status = 'done'; fresh.endedAt = now();
      fresh.data = { ...names, result, attackerSettled: attacker, defenderSettled: defender, seen: false, actions: fresh.data.actions || [], step: fresh.data.step || 0 };
      await store.saveRaid(fresh); return fresh;
    })().finally(() => settling.delete(raid.id));
    settling.set(raid.id, job); return job;
  }

  // Raids whose browser went away are finished or dropped.
  async function sweep() {
    for (const raid of await store.liveRaids()) {
      // One raid in trouble must never stop everybody else's raids.
      try {
        if (raid.status === 'countdown' && now() > raid.beginsAt + BEGIN_GRACE_MS) { raid.status = 'cancelled'; raid.endedAt = now(); await store.saveRaid(raid); }
        else if (raid.status === 'active' && now() > raid.beginsAt + ACTIVE_LIMIT_MS) await conclude(raid, []);
      } catch (e) { console.error('raid sweep', e.message); }
    }
  }

  // Why this attacker may not raid this village right now (null when allowed).
  async function blocked(attackerId, defenderId, rules) {
    if (attackerId === defenderId) return 'self';
    const history = counting(await store.raidsOf(defenderId, now() - Math.max(rules.shieldMs, rules.cooldownMs) - ACTIVE_LIMIT_MS));
    for (const r of history) {
      const asDefender = r.defenderId === defenderId;
      if (asDefender && LIVE.has(r.status)) return 'busy';
      if (asDefender && r.status === 'done' && now() < r.endedAt + rules.shieldMs) return 'shielded';
      if (asDefender && r.attackerId === attackerId && r.status === 'done' && now() < r.createdAt + rules.cooldownMs) return 'cooldown';
      if (asDefender && r.attackerId === attackerId && r.status === 'cancelled' && now() < r.endedAt + rules.cancelMs) return 'cooldown';
    }
    return null;
  }

  const shieldLeft = (history, userId, rules) => Math.max(0, ...counting(history).filter(r => r.defenderId === userId && r.status === 'done').map(r => Math.ceil((r.endedAt + rules.shieldMs - now()) / 1000)));

  // Every other village with what is stopping a raid on it, and for how long.
  async function directory(pvp, userId, mine) {
    const { PVP } = pvp, history = counting(await store.recentRaids(now() - Math.max(PVP.shieldMs, PVP.cooldownMs) - ACTIVE_LIMIT_MS)), list = [];
    for (const v of await store.listVillages()) {
      if (v.userId === userId || !usable(v.state) || !v.state.villageNamed) continue;
      const waits = [];
      if (!pvp.canBeRaided(v.state)) waits.push(['learning', 0]);
      else if (!pvp.similarTownHall(mine.state, v.state)) waits.push(['level', 0]);
      for (const r of history) {
        if (r.defenderId !== v.userId) continue;
        if (LIVE.has(r.status)) waits.push(['busy', 0]);
        if (r.status === 'done' && now() < r.endedAt + PVP.shieldMs) waits.push(['shielded', r.endedAt + PVP.shieldMs - now()]);
        if (r.attackerId === userId && r.status === 'done' && now() < r.createdAt + PVP.cooldownMs) waits.push(['cooldown', r.createdAt + PVP.cooldownMs - now()]);
        if (r.attackerId === userId && r.status === 'cancelled' && now() < r.endedAt + PVP.cancelMs) waits.push(['cooldown', r.endedAt + PVP.cancelMs - now()]);
      }
      waits.sort((a, b) => b[1] - a[1]);
      list.push({ id: v.userId, name: String(v.state.name || 'Rival village').slice(0, 24), avatar: face(v.state), townHall: Number(pvp.townHall(v.state)) || 1, loot: pvp.lootPreview(v.state), status: waits.length ? waits[0][0] : 'ready', seconds: waits.length ? Math.ceil(waits[0][1] / 1000) : 0 });
    }
    return { villages: list.slice(0, 200), shield: shieldLeft(history, userId, PVP) };
  }

  async function handle(action, userId, body) {
    const pvp = await load(), { PVP } = pvp;
    await sweep();
    const mine = await store.getVillage(userId);
    const reply = (status, data) => ({ status, data });

    if (action === 'status') {
      const history = await store.raidsOf(userId, now() - LOG_MS);
      const incomingRaid = history.find(r => r.defenderId === userId && LIVE.has(r.status));
      const done = history.filter(r => r.status === 'done').sort((a, b) => b.endedAt - a.endedAt);
      const news = done.filter(r => r.defenderId === userId && !r.data.seen).reverse().map(r => ({ id: r.id, attacker: r.data.attackerName, result: r.data.result, raidSeq: r.data.defenderSettled?.raidSeq, previous: r.data.defenderSettled?.previous, updatedAt: r.data.defenderSettled?.updatedAt }));
      const log = done.slice(0, 10).map(r => ({ attack: r.attackerId === userId, other: r.attackerId === userId ? r.data.defenderName : r.data.attackerName, at: r.endedAt, win: r.data.result.win, destruction: r.data.result.destruction, gold: r.data.result.gold, elixir: r.data.result.elixir }));
      return reply(200, {
        shield: shieldLeft(history, userId, PVP),
        incoming: incomingRaid ? { id: incomingRaid.id, attacker: incomingRaid.data.attackerName, status: incomingRaid.status, beginsIn: Math.max(0, Math.ceil((incomingRaid.beginsAt - now()) / 1000)) } : null,
        news, log, village: mine ? { updatedAt: mine.updatedAt, raidSeq: mine.state.raidSeq || 0 } : null
      });
    }

    if (action === 'seen') {
      for (const id of Array.isArray(body.ids) ? body.ids.slice(0, 20) : []) { const r = await store.getRaid(String(id)); if (r && r.defenderId === userId && r.status === 'done') { r.data.seen = true; await store.saveRaid(r); } }
      return reply(200, { ok: true });
    }

    // The village being attacked may follow along: the same starting village and the attacker's inputs so far.
    if (action === 'watch') {
      const raid = await store.getRaid(String(body.raidId || ''));
      if (!raid || raid.defenderId !== userId) return reply(404, { error: 'no_raid' });
      const data = raid.data;
      return reply(200, { status: raid.status, actions: data.actions || [], step: data.step || 0, attackerName: data.attackerName,
        ...(raid.status === 'active' && !body.have ? { defender: data.snapshot, seed: data.seed, taking: data.taking } : {}) });
    }

    // Anyone who has won the practice raids may look, even while their own ruins keep them from attacking.
    if (action === 'list') {
      if (!mine || !pvp.practiceWon(mine.state)) return reply(403, { error: 'locked' });
      return reply(200, { ...await directory(pvp, userId, mine), ready: pvp.raidUnlocked(mine.state) });
    }
    if (!mine || !pvp.raidUnlocked(mine.state)) return reply(403, { error: 'locked' });

    if (action === 'find') {
      const skip = new Set(Array.isArray(body.skip) ? body.skip.map(String).slice(0, 50) : []);
      const candidates = (await store.listVillages()).filter(v => v.userId !== userId && usable(v.state) && pvp.canBeRaided(v.state) && pvp.similarTownHall(mine.state, v.state));
      for (let i = candidates.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [candidates[i], candidates[j]] = [candidates[j], candidates[i]]; }
      candidates.sort((a, b) => skip.has(a.userId) - skip.has(b.userId));
      for (const v of candidates) {
        if (await blocked(userId, v.userId, PVP)) continue;
        return reply(200, { target: { id: v.userId, name: String(v.state.name || 'Rival village').slice(0, 24), avatar: face(v.state), townHall: Number(pvp.townHall(v.state)) || 1, loot: pvp.lootPreview(v.state) } });
      }
      return reply(200, { target: null });
    }

    if (action === 'start') {
      // Nobody marches out while their own village has a raid coming or running.
      if ((await store.raidsOf(userId, now() - LOG_MS)).some(r => r.defenderId === userId && LIVE.has(r.status))) return reply(409, { error: 'under_attack' });
      const defenderId = String(body.defenderId || '');
      const theirs = (await store.listVillages()).find(v => v.userId === defenderId);
      if (!theirs || !usable(theirs.state) || !pvp.canBeRaided(theirs.state) || !pvp.similarTownHall(mine.state, theirs.state)) return reply(409, { error: 'unavailable' });
      const why = await blocked(userId, defenderId, PVP); if (why) return reply(409, { error: why });
      const plan = pvp.villageView(clone(mine.state)).planExpedition(body.taking); if (!plan.ok) return reply(422, { error: 'army', message: plan.errors[0] });
      const raid = { id: crypto.randomUUID(), attackerId: userId, defenderId, status: 'countdown', createdAt: now(), beginsAt: now() + PVP.countdown * 1000, endedAt: 0,
        data: { taking: plan.taking, seed: crypto.randomInt(1, 2 ** 31), attackerName: String(mine.state.name || 'A rival').slice(0, 24), defenderName: String(theirs.state.name || 'Rival village').slice(0, 24) } };
      if (!await store.createRaid(raid)) return reply(409, { error: 'busy' });
      return reply(200, { raidId: raid.id, beginsIn: PVP.countdown, attackerName: raid.data.attackerName, defenderName: raid.data.defenderName });
    }

    const raid = await store.getRaid(String(body.raidId || ''));
    if (!raid || raid.attackerId !== userId) return reply(404, { error: 'no_raid' });

    if (action === 'cancel') {
      if (raid.status === 'countdown' || (raid.status === 'active' && !(raid.data.actions || []).length)) { raid.status = 'cancelled'; raid.endedAt = now(); await store.saveRaid(raid); return reply(200, { ok: true }); }
      return reply(409, { error: 'committed' });
    }
    if (action === 'begin') {
      if (raid.status !== 'countdown') return reply(409, { error: 'state' });
      if (now() < raid.beginsAt - 1000) return reply(409, { error: 'early', beginsIn: Math.ceil((raid.beginsAt - now()) / 1000) });
      // The defender is copied only now, so whatever they did during the warning counts.
      const theirs = await store.getVillage(raid.defenderId); if (!theirs || !usable(theirs.state)) return reply(409, { error: 'unavailable' });
      const snapshot = clone(theirs.state); delete snapshot.accountId; delete snapshot.syncedAt; delete snapshot.settings;
      const plan = pvp.villageView(clone(mine.state)).planExpedition(raid.data.taking); if (!plan.ok) return reply(422, { error: 'army', message: plan.errors[0] });
      // Only what the battle needs leaves the server.
      const shown = { name: snapshot.name, buildings: snapshot.buildings, army: snapshot.army, citizens: snapshot.citizens, gold: snapshot.gold, elixir: snapshot.elixir, villageNamed: true, tutorial: snapshot.tutorial, completed: {} };
      // Soldiers already marching elsewhere are not at home to defend: out on another raid, or still waiting at a practice camp.
      const army = { ...shown.army }, marching = (await store.raidsOf(raid.defenderId, now() - LOG_MS)).filter(r => r.attackerId === raid.defenderId && LIVE.has(r.status));
      for (const taken of [...marching.map(r => r.data.taking), snapshot.away]) for (const [type, n] of Object.entries(taken || {})) if (army[type]) army[type] = Math.max(0, army[type] - (Number(n) || 0));
      shown.army = army;
      // A village the battle cannot be built from is not raided at all.
      try { pvp.buildRaid(clone(shown), raid.data.seed); } catch (e) { console.error('raid build', e.message); raid.status = 'cancelled'; raid.endedAt = now(); await store.saveRaid(raid); return reply(409, { error: 'unavailable' }); }
      // The attacker may have called it off while this was being prepared.
      if ((await store.getRaid(raid.id))?.status !== 'countdown') return reply(409, { error: 'state' });
      raid.status = 'active'; Object.assign(raid.data, { snapshot: shown, attacker: clone(mine.state), actions: [], step: 0 }); await store.saveRaid(raid);
      return reply(200, { defender: shown, seed: raid.data.seed, taking: raid.data.taking });
    }
    if (action === 'actions') {
      if (raid.status !== 'active') return reply(409, { error: 'state' });
      await store.raidProgress(raid.id, cleanActions(body.actions), Number.isInteger(body.step) ? Math.max(0, Math.min(5000, body.step)) : 0);
      return reply(200, { ok: true });
    }
    if (action === 'finish') {
      const finished = raid.status === 'active' ? await conclude(raid, body.actions) : raid;
      if (finished.status === 'cancelled') return reply(200, { cancelled: true });
      if (finished.status !== 'done') return reply(409, { error: 'state' });
      return reply(200, { result: finished.data.result, ...finished.data.attackerSettled });
    }
    return reply(404, { error: 'not_found' });
  }

  // True while this player's own attack is running: their village must not be saved over until it is settled.
  async function attacking(userId) { return (await store.liveRaids()).some(r => r.attackerId === userId && r.status === 'active'); }

  return { handle, sweep, attacking };
}
module.exports = { createRaids };
