// Accounts and village storage API. Mounted by server.cjs. Routes: /healthz, /api/*, /auth/*.
const crypto = require('node:crypto');
const { OidcError, rand } = require('./oidc.cjs');
const { createRaids } = require('./raids.cjs');

const SESSION_MS = 30 * 24 * 3600 * 1000, STATE_MS = 10 * 60 * 1000, MAX_BODY = 600 * 1024;
const ERRORS = new Set(['cancelled', 'unavailable', 'failed', 'disabled', 'expired', 'busy']);
const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f<>"'`]/g, '').trim().slice(0, n);

function validateVillage(state) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return null;
  if (state.version !== 3) return null;
  for (const k of ['gold', 'elixir', 'gems', 'trophies', 'bankGold']) if (state[k] !== undefined && !(Number.isFinite(state[k]) && state[k] >= 0 && state[k] <= 1e9)) return null;
  if (!Array.isArray(state.buildings) || state.buildings.length > 400) return null;
  if (state.citizens !== undefined && (!Array.isArray(state.citizens) || state.citizens.length > 300)) return null;
  const copy = JSON.parse(JSON.stringify(state)); delete copy.account; return copy;
}

function createApi({ store, providers, publicUrl, trustProxy = false, now = () => Date.now() }) {
  const origin = new URL(publicUrl).origin, secure = origin.startsWith('https://');
  const raids = createRaids({ store, now });
  const hits = new Map();
  const limited = ip => { const t = now(), list = (hits.get(ip) || []).filter(x => t - x < 600000); list.push(t); hits.set(ip, list); if (hits.size > 5000) hits.clear(); return list.length > 40; };
  const ipOf = req => trustProxy ? String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress : req.socket.remoteAddress;
  const cookieOf = req => { const m = /(?:^|;\s*)cos_sid=([A-Za-z0-9_-]{20,80})/.exec(req.headers.cookie || ''); return m ? m[1] : null; };
  const setCookie = (res, value, maxAge) => res.setHeader('Set-Cookie', `cos_sid=${value}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${secure ? '; Secure' : ''}`);
  const json = (res, status, body) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(JSON.stringify(body)); };
  const redirect = (res, to) => { res.writeHead(302, { Location: to, 'Cache-Control': 'no-store' }); res.end(); };
  const fail = (res, code) => redirect(res, '/?auth_error=' + (ERRORS.has(code) ? code : 'failed'));
  const sameOrigin = req => { const o = req.headers.origin; if (!o) return false; if (o === origin) return true; return !secure && o === 'http://' + req.headers.host; };
  const body = req => new Promise((ok, bad) => { let n = 0; const parts = []; req.on('data', c => { n += c.length; if (n > MAX_BODY) { bad(new Error('big')); req.destroy(); } else parts.push(c); }); req.on('end', () => ok(Buffer.concat(parts).toString('utf8'))); req.on('error', bad); });

  async function currentUser(req) {
    const tok = cookieOf(req); if (!tok) return null;
    const s = await store.getSession(tok); if (!s) return null;
    const u = await store.getUser(s.userId); if (!u || u.disabledAt) { await store.deleteSession(tok); return null; }
    return u;
  }
  const publicUser = u => ({ id: u.id, name: u.username, avatar: u.avatar || null, provider: u.provider });

  async function handle(req, res, url) {
    const p = url.pathname;
    if (p === '/healthz') { json(res, 200, { ok: true }); return true; }
    if (!p.startsWith('/api/') && !p.startsWith('/auth/')) return false;
    try {
      if (p === '/api/config' && req.method === 'GET') { json(res, 200, { providers: Object.fromEntries(['google', 'neon'].map(k => [k, !!providers[k]])) }); return true; }
      const m = /^\/auth\/(google|neon)\/(start|callback)$/.exec(p);
      if (m) {
        if (req.method !== 'GET') { json(res, 405, { error: 'method' }); return true; }
        // Pop-up sign-ins are remembered in a short-lived cookie so the provider trip ends on a page that closes itself.
        const hadPopup = /(?:^|;\s*)cos_popup=1/.test(req.headers.cookie || ''), popup = m[2] === 'start' ? url.searchParams.get('popup') === '1' : hadPopup;
        if (m[2] === 'start' && (popup || hadPopup)) res.setHeader('Set-Cookie', `cos_popup=${popup ? 1 : ''}; HttpOnly; SameSite=Lax; Path=/auth; Max-Age=${popup ? 900 : 0}${secure ? '; Secure' : ''}`);
        const fail = (res, code) => { const c = ERRORS.has(code) ? code : 'failed'; redirect(res, popup ? '/auth-done.html?error=' + c : '/?auth_error=' + c); };
        const provider = providers[m[1]]; if (!provider) { fail(res, 'unavailable'); return true; }
        if (limited(ipOf(req))) { fail(res, 'busy'); return true; }
        if (m[2] === 'start') {
          const r = provider.newRequest(); await store.saveOAuthState({ state: r.state, provider: m[1], nonce: r.nonce, verifier: r.verifier, expiresAt: now() + STATE_MS });
          let to; try { to = await provider.authorizeUrl(r); } catch { fail(res, 'unavailable'); return true; }
          redirect(res, to); return true;
        }
        if (url.searchParams.get('error')) { fail(res, 'cancelled'); return true; }
        const code = url.searchParams.get('code'), state = url.searchParams.get('state');
        if (!code || !state) { fail(res, 'failed'); return true; }
        const saved = await store.takeOAuthState(state);
        if (!saved || saved.provider !== m[1]) { fail(res, 'expired'); return true; }
        let claims, tokens;
        try { tokens = await provider.exchange({ code, verifier: saved.verifier }); claims = await provider.verifyIdToken(tokens.id_token, { nonce: saved.nonce }); }
        catch (e) { fail(res, e instanceof OidcError && e.code === 'provider_unreachable' ? 'unavailable' : 'failed'); return true; }
        if (m[1] === 'neon') { // Confirm the account still exists and is not disabled.
          try { const ui = await provider.userinfo(tokens.access_token); if (ui && (ui.status === 401 || ui.status === 403 || ui.status === 404)) { fail(res, 'disabled'); return true; } } catch { /* offline userinfo is not fatal */ }
        }
        const username = clean(claims.preferred_username || claims.name || claims.given_name || 'Player', 40) || 'Player';
        const avatar = typeof claims.picture === 'string' && /^https:\/\/[^\s"'<>]{1,400}$/.test(claims.picture) ? claims.picture : null;
        const user = await store.upsertUser({ provider: m[1], sub: claims.sub, username, avatar });
        if (user.disabledAt) { fail(res, 'disabled'); return true; }
        const token = rand(32); await store.createSession(user.id, token, now() + SESSION_MS); setCookie(res, token, Math.floor(SESSION_MS / 1000));
        redirect(res, popup ? '/auth-done.html' : '/'); return true;
      }
      if (p === '/api/me' && req.method === 'GET') { const u = await currentUser(req); json(res, 200, { user: u ? publicUser(u) : null }); return true; }
      if (p === '/api/logout' && req.method === 'POST') {
        if (!sameOrigin(req)) { json(res, 403, { error: 'origin' }); return true; }
        const tok = cookieOf(req); if (tok) await store.deleteSession(tok); setCookie(res, '', 0); json(res, 200, { ok: true }); return true;
      }
      const raid = /^\/api\/pvp\/(status|find|list|watch|start|begin|actions|finish|cancel|seen)$/.exec(p);
      if (raid) {
        const u = await currentUser(req); if (!u) { json(res, 401, { error: 'signed_out' }); return true; }
        let data = {};
        if (raid[1] === 'status') { if (req.method !== 'GET') { json(res, 405, { error: 'method' }); return true; } }
        else {
          if (req.method !== 'POST') { json(res, 405, { error: 'method' }); return true; }
          if (!sameOrigin(req)) { json(res, 403, { error: 'origin' }); return true; }
          try { data = JSON.parse(await body(req) || '{}') || {}; } catch { json(res, 400, { error: 'bad_json' }); return true; }
        }
        const out = await raids.handle(raid[1], u.id, data); json(res, out.status, out.data); return true;
      }
      if (p === '/api/village') {
        const u = await currentUser(req); if (!u) { json(res, 401, { error: 'signed_out' }); return true; }
        if (req.method === 'GET') { const v = await store.getVillage(u.id); if (!v) json(res, 404, { error: 'none' }); else json(res, 200, v); return true; }
        if (req.method === 'PUT') {
          if (!sameOrigin(req)) { json(res, 403, { error: 'origin' }); return true; }
          if (!/^application\/json/i.test(req.headers['content-type'] || '')) { json(res, 415, { error: 'type' }); return true; }
          let data; try { data = JSON.parse(await body(req)); } catch { json(res, 400, { error: 'bad_json' }); return true; }
          const state = validateVillage(data?.state); if (!state) { json(res, 422, { error: 'invalid_village' }); return true; }
          if (await raids.attacking(u.id)) { json(res, 409, { error: 'raiding' }); return true; }
          const stored = await store.getVillage(u.id);
          if (stored && (state.raidSeq || 0) < (stored.state.raidSeq || 0)) { json(res, 409, { error: 'raided', updatedAt: stored.updatedAt }); return true; }
          const r = await store.putVillage(u.id, state, data.baseUpdatedAt);
          if (r.conflict) json(res, 409, { error: 'conflict', updatedAt: r.updatedAt }); else json(res, 200, { updatedAt: r.updatedAt });
          return true;
        }
        json(res, 405, { error: 'method' }); return true;
      }
      json(res, 404, { error: 'not_found' }); return true;
    } catch (e) { console.error('api error', e.code || e.message); if (!res.headersSent) json(res, 500, { error: 'server' }); return true; }
  }
  return { handle, currentUser, sweepRaids: () => raids.sweep() };
}
module.exports = { createApi, validateVillage };
