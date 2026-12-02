// Storage for accounts, sessions, OAuth requests and villages. Memory (dev/tests) or Postgres (production).
const crypto = require('node:crypto');
const hashToken = t => crypto.createHash('sha256').update(t).digest('hex');

function memoryStore() {
  const states = new Map(), users = new Map(), byKey = new Map(), sessions = new Map(), villages = new Map(), raids = new Map();
  const copy = r => r ? JSON.parse(JSON.stringify(r)) : null, live = r => r.status === 'countdown' || r.status === 'active';
  return {
    kind: 'memory', async init() {},
    async saveOAuthState(s) { states.set(s.state, s); },
    async takeOAuthState(state) { const s = states.get(state); states.delete(state); return s && s.expiresAt > Date.now() ? s : null; },
    async upsertUser({ provider, sub, username, avatar }) {
      const key = provider + ':' + sub; let id = byKey.get(key);
      if (!id) { id = crypto.randomUUID(); byKey.set(key, id); users.set(id, { id, provider, sub, username, avatar, createdAt: Date.now(), disabledAt: null }); }
      else Object.assign(users.get(id), { username, avatar });
      return { ...users.get(id) };
    },
    async getUser(id) { const u = users.get(id); return u ? { ...u } : null; },
    async setDisabled(id, v) { const u = users.get(id); if (u) u.disabledAt = v ? Date.now() : null; },
    async createSession(userId, token, expiresAt) { sessions.set(hashToken(token), { userId, expiresAt }); },
    async getSession(token) { const s = sessions.get(hashToken(token)); return s && s.expiresAt > Date.now() ? { ...s } : null; },
    async deleteSession(token) { sessions.delete(hashToken(token)); },
    async deleteUserData(userId) { villages.delete(userId); for (const [k, s] of sessions) if (s.userId === userId) sessions.delete(k); },
    async getVillage(userId) { const v = villages.get(userId); return v ? { state: v.state, updatedAt: v.updatedAt } : null; },
    async putVillage(userId, state, base) {
      const cur = villages.get(userId);
      if (cur && base !== undefined && base !== null && Number(base) !== cur.updatedAt) return { conflict: true, updatedAt: cur.updatedAt };
      if (cur && (base === undefined || base === null)) return { conflict: true, updatedAt: cur.updatedAt };
      const updatedAt = Math.max(Date.now(), (cur?.updatedAt || 0) + 1); villages.set(userId, { state, updatedAt }); return { ok: true, updatedAt };
    },
    async listVillages() { return [...villages].map(([userId, v]) => ({ userId, state: v.state, updatedAt: v.updatedAt })); },
    // One live raid per defender and per attacker.
    async createRaid(raid) { if ([...raids.values()].some(r => live(r) && (r.defenderId === raid.defenderId || r.attackerId === raid.attackerId))) return false; raids.set(raid.id, copy(raid)); return true; },
    async getRaid(id) { return copy(raids.get(id)); },
    async saveRaid(raid) { raids.set(raid.id, copy(raid)); },
    async liveRaids() { return [...raids.values()].filter(live).map(copy); },
    async recentRaids(since) { return [...raids.values()].filter(r => r.createdAt >= since || live(r)).map(copy); },
    // Only a running raid takes new inputs, so a late message can never reopen a settled one.
    async raidProgress(id, actions, step) { const r = raids.get(id); if (!r || r.status !== 'active') return; if (actions.length >= (r.data.actions || []).length) r.data.actions = copy(actions); r.data.step = Math.max(r.data.step || 0, step); },
    async raidsOf(userId, since) { return [...raids.values()].filter(r => (r.attackerId === userId || r.defenderId === userId) && (r.createdAt >= since || live(r))).map(copy); },
    // Finished raids stay in the log but stop counting towards shields and waits.
    async clearWaits() { let n = 0; for (const r of raids.values()) if (!live(r)) { r.data.waitsCleared = true; n++; } return n; },
    async cleanup() { const n = Date.now(); for (const [k, v] of states) if (v.expiresAt <= n) states.delete(k); for (const [k, v] of sessions) if (v.expiresAt <= n) sessions.delete(k); }
  };
}

function postgresStore(url) {
  const { Pool } = require('pg');
  const pool = new Pool({ connectionString: url, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false }, max: 8 });
  // An idle connection dropping (a database restart) must not take the server down; the pool opens a new one.
  pool.on('error', e => console.error('database connection', e.code || e.message));
  const q = (t, p) => pool.query(t, p);
  const CLEAR_WAITS = `update cos_raids set data = data || '{"waitsCleared":true}'::jsonb where status in ('done','cancelled')`;
  const raidRow = r => ({ id: r.id, attackerId: r.attacker_id, defenderId: r.defender_id, status: r.status, createdAt: Number(r.created_ms), beginsAt: Number(r.begins_ms), endedAt: Number(r.ended_ms), data: r.data });
  return {
    kind: 'postgres',
    async init() {
      await q(`create table if not exists cos_users(id uuid primary key default gen_random_uuid(), provider text not null, sub text not null, username text not null, avatar text, created_at timestamptz not null default now(), disabled_at timestamptz, unique(provider, sub))`);
      await q(`create table if not exists cos_sessions(token_hash text primary key, user_id uuid not null references cos_users(id) on delete cascade, expires_at timestamptz not null)`);
      await q(`create table if not exists cos_oauth_states(state text primary key, provider text not null, nonce text not null, verifier text not null, expires_at timestamptz not null)`);
      await q(`create table if not exists cos_villages(user_id uuid primary key references cos_users(id) on delete cascade, state jsonb not null, updated_ms bigint not null)`);
      await q(`create table if not exists cos_raids(id uuid primary key, attacker_id uuid not null references cos_users(id) on delete cascade, defender_id uuid not null references cos_users(id) on delete cascade, status text not null, created_ms bigint not null, begins_ms bigint not null, ended_ms bigint not null default 0, data jsonb not null)`);
      await q(`create unique index if not exists cos_raids_live_defender on cos_raids(defender_id) where status in ('countdown','active')`);
      await q(`create unique index if not exists cos_raids_live_attacker on cos_raids(attacker_id) where status in ('countdown','active')`);
      await q(`create index if not exists cos_raids_defender on cos_raids(defender_id, created_ms)`);
      // One-time wipe requested by the owner (2 December 2026). Only the game's own cos_ tables are touched; the marker row makes it run once.
      await q(`create table if not exists cos_meta(key text primary key, done_at timestamptz not null default now())`);
      const c = await pool.connect();
      try {
        await c.query('begin');
        const first = await c.query(`insert into cos_meta(key) values('wipe-2026-12-02') on conflict do nothing returning key`);
        if (first.rowCount) {
          const n = (await c.query('select (select count(*) from cos_users) as users, (select count(*) from cos_villages) as villages')).rows[0];
          await c.query('delete from cos_sessions'); await c.query('delete from cos_villages'); await c.query('delete from cos_oauth_states'); await c.query('delete from cos_users');
          console.log(`one-time wipe: removed ${n.users} accounts and ${n.villages} saved villages`);
        }
        // One-time clears of every raid shield and wait, each requested by the owner. A new key runs once more.
        for (const key of ['clear-waits-2026-12-02', 'clear-waits-2026-12-02-b']) {
          if (!(await c.query('insert into cos_meta(key) values($1) on conflict do nothing returning key', [key])).rowCount) continue;
          console.log(`one-time clear ${key}: removed raid waits from ${(await c.query(CLEAR_WAITS)).rowCount} finished raids`);
        }
        // Owner request, 2 December 2026: remove the test account (Google sign-in, village "test1") for good. Only a single exact match is removed.
        if ((await c.query(`insert into cos_meta(key) values('remove-test1-2026-12-02') on conflict do nothing returning key`)).rowCount) {
          const named = (await c.query(`select u.id, u.provider from cos_users u join cos_villages v on v.user_id=u.id where lower(trim(v.state->>'name'))='test1'`)).rows;
          const google = named.filter(r => r.provider === 'google');
          if (google.length === 1) {
            const raids = (await c.query('select count(*) as n from cos_raids where attacker_id=$1 or defender_id=$1', [google[0].id])).rows[0].n;
            await c.query('delete from cos_users where id=$1', [google[0].id]); // sign-ins, village and raids go with it
            console.log(`one-time removal of test1: removed 1 Google account, its village and ${raids} raid records`);
          } else console.log(`one-time removal of test1: nothing removed (${google.length} Google and ${named.length - google.length} other accounts have that village name)`);
        }
        await c.query('commit');
      } catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.release(); }
    },
    async clearWaits() { return (await q(CLEAR_WAITS)).rowCount; },
    async saveOAuthState(s) { await q('insert into cos_oauth_states(state,provider,nonce,verifier,expires_at) values($1,$2,$3,$4,to_timestamp($5/1000.0))', [s.state, s.provider, s.nonce, s.verifier, s.expiresAt]); },
    async takeOAuthState(state) { const r = await q('delete from cos_oauth_states where state=$1 and expires_at>now() returning provider,nonce,verifier', [state]); return r.rows[0] ? { state, ...r.rows[0] } : null; },
    async upsertUser({ provider, sub, username, avatar }) {
      const r = await q(`insert into cos_users(provider,sub,username,avatar) values($1,$2,$3,$4) on conflict(provider,sub) do update set username=excluded.username, avatar=excluded.avatar returning id,provider,sub,username,avatar,disabled_at`, [provider, sub, username, avatar]);
      const u = r.rows[0]; return { id: u.id, provider: u.provider, sub: u.sub, username: u.username, avatar: u.avatar, disabledAt: u.disabled_at };
    },
    async getUser(id) { const r = await q('select id,provider,sub,username,avatar,disabled_at from cos_users where id=$1', [id]); const u = r.rows[0]; return u ? { id: u.id, provider: u.provider, sub: u.sub, username: u.username, avatar: u.avatar, disabledAt: u.disabled_at } : null; },
    async setDisabled(id, v) { await q('update cos_users set disabled_at=$2 where id=$1', [id, v ? new Date() : null]); },
    async createSession(userId, token, expiresAt) { await q('insert into cos_sessions(token_hash,user_id,expires_at) values($1,$2,to_timestamp($3/1000.0))', [hashToken(token), userId, expiresAt]); },
    async getSession(token) { const r = await q('select user_id from cos_sessions where token_hash=$1 and expires_at>now()', [hashToken(token)]); return r.rows[0] ? { userId: r.rows[0].user_id } : null; },
    async deleteSession(token) { await q('delete from cos_sessions where token_hash=$1', [hashToken(token)]); },
    async deleteUserData(userId) { await q('delete from cos_users where id=$1', [userId]); },
    async getVillage(userId) { const r = await q('select state,updated_ms from cos_villages where user_id=$1', [userId]); return r.rows[0] ? { state: r.rows[0].state, updatedAt: Number(r.rows[0].updated_ms) } : null; },
    async putVillage(userId, state, base) {
      const c = await pool.connect();
      try {
        await c.query('begin'); const cur = (await c.query('select updated_ms from cos_villages where user_id=$1 for update', [userId])).rows[0];
        if (cur && (base === undefined || base === null || Number(base) !== Number(cur.updated_ms))) { await c.query('rollback'); return { conflict: true, updatedAt: Number(cur.updated_ms) }; }
        const updatedAt = Math.max(Date.now(), Number(cur?.updated_ms || 0) + 1);
        await c.query('insert into cos_villages(user_id,state,updated_ms) values($1,$2,$3) on conflict(user_id) do update set state=excluded.state, updated_ms=excluded.updated_ms', [userId, JSON.stringify(state), updatedAt]);
        await c.query('commit'); return { ok: true, updatedAt };
      } catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.release(); }
    },
    async listVillages() { const r = await q('select v.user_id, v.state, v.updated_ms from cos_villages v join cos_users u on u.id=v.user_id where u.disabled_at is null order by v.updated_ms desc limit 500'); return r.rows.map(x => ({ userId: x.user_id, state: x.state, updatedAt: Number(x.updated_ms) })); },
    async createRaid(v) { const r = await q('insert into cos_raids(id,attacker_id,defender_id,status,created_ms,begins_ms,ended_ms,data) values($1,$2,$3,$4,$5,$6,$7,$8) on conflict do nothing', [v.id, v.attackerId, v.defenderId, v.status, v.createdAt, v.beginsAt, v.endedAt, JSON.stringify(v.data)]); return r.rowCount === 1; },
    async getRaid(id) { if (!/^[0-9a-f-]{36}$/i.test(id)) return null; const r = await q('select * from cos_raids where id=$1', [id]); return r.rows[0] ? raidRow(r.rows[0]) : null; },
    async saveRaid(v) { await q('update cos_raids set status=$2, ended_ms=$3, data=$4 where id=$1', [v.id, v.status, v.endedAt, JSON.stringify(v.data)]); },
    async liveRaids() { const r = await q(`select * from cos_raids where status in ('countdown','active')`); return r.rows.map(raidRow); },
    async recentRaids(since) { const r = await q(`select * from cos_raids where created_ms>=$1 or status in ('countdown','active')`, [since]); return r.rows.map(raidRow); },
    async raidProgress(id, actions, step) { await q(`update cos_raids set data = data || jsonb_build_object('actions', case when jsonb_array_length($2::jsonb) >= jsonb_array_length(coalesce(data->'actions','[]'::jsonb)) then $2::jsonb else data->'actions' end, 'step', greatest(coalesce((data->>'step')::int,0), $3::int)) where id=$1 and status='active'`, [id, JSON.stringify(actions), step]); },
    async raidsOf(userId, since) { const r = await q(`select * from cos_raids where (attacker_id=$1 or defender_id=$1) and (created_ms>=$2 or status in ('countdown','active'))`, [userId, since]); return r.rows.map(raidRow); },
    async cleanup() { await q(`delete from cos_raids where created_ms<$1 and status in ('done','cancelled')`, [Date.now() - 8 * 24 * 3600000]); await q('delete from cos_oauth_states where expires_at<=now()'); await q('delete from cos_sessions where expires_at<=now()'); }
  };
}
module.exports = { memoryStore, postgresStore, hashToken };
