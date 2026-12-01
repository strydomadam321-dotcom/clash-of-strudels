// Minimal OpenID Connect relying party (authorization code + PKCE), no dependencies.
// Used for Google and for Neon AI. ID tokens are verified against the provider's JWKS (RS256 / ES256).
const crypto = require('node:crypto');
const b64u = b => Buffer.from(b).toString('base64url');
const rand = (n = 32) => crypto.randomBytes(n).toString('base64url');
const sha256 = s => crypto.createHash('sha256').update(s).digest();

class OidcError extends Error { constructor(code, detail) { super(detail || code); this.code = code; } }

class OidcProvider {
  constructor({ name, issuer, clientId, clientSecret, redirectUri, scope = 'openid profile', issuers, authorizeUrl, tokenUrl, jwksUrl, userinfoUrl, fetchImpl = globalThis.fetch }) {
    Object.assign(this, { name, issuer, clientId, clientSecret, redirectUri, scope, issuers: issuers || [issuer], fetchImpl });
    this.fixed = { authorizeUrl, tokenUrl, jwksUrl, userinfoUrl };
    this.meta = null; this.metaAt = 0; this.jwks = null; this.jwksAt = 0;
  }
  async getJson(url, init = {}) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 8000);
    try {
      const res = await this.fetchImpl(url, { ...init, signal: ctl.signal });
      const text = await res.text(); let body = null; try { body = JSON.parse(text); } catch {}
      return { status: res.status, body };
    } catch (e) { throw new OidcError('provider_unreachable', e.message); } finally { clearTimeout(timer); }
  }
  async discover() {
    if (this.meta && Date.now() - this.metaAt < 600000) return this.meta;
    const f = this.fixed;
    if (f.authorizeUrl && f.tokenUrl && f.jwksUrl) this.meta = { authorization_endpoint: f.authorizeUrl, token_endpoint: f.tokenUrl, jwks_uri: f.jwksUrl, userinfo_endpoint: f.userinfoUrl };
    else {
      const r = await this.getJson(this.issuer.replace(/\/$/, '') + '/.well-known/openid-configuration');
      if (r.status !== 200 || !r.body?.authorization_endpoint || !r.body?.token_endpoint || !r.body?.jwks_uri) throw new OidcError('discovery_failed');
      this.meta = r.body;
    }
    this.metaAt = Date.now(); return this.meta;
  }
  newRequest() { const verifier = rand(48); return { state: rand(24), nonce: rand(24), verifier, challenge: b64u(sha256(verifier)) }; }
  async authorizeUrl({ state, nonce, challenge }) {
    const m = await this.discover(), u = new URL(m.authorization_endpoint);
    u.search = new URLSearchParams({ response_type: 'code', client_id: this.clientId, redirect_uri: this.redirectUri, scope: this.scope, state, nonce, code_challenge: challenge, code_challenge_method: 'S256' }).toString();
    return u.toString();
  }
  async exchange({ code, verifier }) {
    const m = await this.discover();
    const body = new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: this.redirectUri, client_id: this.clientId, client_secret: this.clientSecret, code_verifier: verifier });
    const r = await this.getJson(m.token_endpoint, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' }, body });
    if (r.status !== 200 || !r.body?.id_token) throw new OidcError(r.body?.error === 'invalid_grant' ? 'invalid_grant' : 'token_failed');
    return r.body;
  }
  async loadJwks(force) {
    if (!force && this.jwks && Date.now() - this.jwksAt < 600000) return this.jwks;
    const m = await this.discover(), r = await this.getJson(m.jwks_uri);
    if (r.status !== 200 || !Array.isArray(r.body?.keys)) throw new OidcError('jwks_failed');
    this.jwks = r.body.keys; this.jwksAt = Date.now(); return this.jwks;
  }
  async verifyIdToken(token, { nonce }) {
    const parts = String(token).split('.'); if (parts.length !== 3) throw new OidcError('bad_token');
    let header, claims; try { header = JSON.parse(Buffer.from(parts[0], 'base64url')); claims = JSON.parse(Buffer.from(parts[1], 'base64url')); } catch { throw new OidcError('bad_token'); }
    if (!['RS256', 'ES256'].includes(header.alg)) throw new OidcError('bad_alg');
    let keys = await this.loadJwks(false), jwk = keys.find(k => k.kid === header.kid && (!k.use || k.use === 'sig'));
    if (!jwk) { keys = await this.loadJwks(true); jwk = keys.find(k => k.kid === header.kid && (!k.use || k.use === 'sig')); }
    if (!jwk) throw new OidcError('unknown_key');
    if ((header.alg === 'RS256') !== (jwk.kty === 'RSA')) throw new OidcError('bad_alg');
    let ok = false;
    try {
      const key = crypto.createPublicKey({ key: jwk, format: 'jwk' }), data = Buffer.from(parts[0] + '.' + parts[1]), sig = Buffer.from(parts[2], 'base64url');
      ok = header.alg === 'RS256' ? crypto.verify('sha256', data, key, sig) : crypto.verify('sha256', data, { key, dsaEncoding: 'ieee-p1363' }, sig);
    } catch { ok = false; }
    if (!ok) throw new OidcError('bad_signature');
    const now = Math.floor(Date.now() / 1000), aud = [].concat(claims.aud || []);
    if (!this.issuers.includes(claims.iss)) throw new OidcError('bad_issuer');
    if (!aud.includes(this.clientId) || (aud.length > 1 && claims.azp !== this.clientId)) throw new OidcError('bad_audience');
    if (typeof claims.exp !== 'number' || claims.exp < now - 30) throw new OidcError('expired');
    if (typeof claims.iat === 'number' && claims.iat > now + 120) throw new OidcError('bad_iat');
    if (!nonce || claims.nonce !== nonce) throw new OidcError('bad_nonce');
    if (typeof claims.sub !== 'string' || !claims.sub) throw new OidcError('bad_subject');
    return claims;
  }
  async userinfo(accessToken) {
    const m = await this.discover(); if (!m.userinfo_endpoint || !accessToken) return null;
    const r = await this.getJson(m.userinfo_endpoint, { headers: { Authorization: 'Bearer ' + accessToken, Accept: 'application/json' } });
    return r;
  }
}
module.exports = { OidcProvider, OidcError, rand, sha256 };
