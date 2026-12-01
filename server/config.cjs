// Builds the API from environment variables. Secrets are read here only and never logged.
const { OidcProvider } = require('./oidc.cjs');
const { memoryStore, postgresStore } = require('./store.cjs');
const { createApi } = require('./api.cjs');
function buildFromEnv(env = process.env, port = 5173) {
  const publicUrl = (env.PUBLIC_URL || `http://localhost:${port}`).replace(/\/$/, '');
  const providers = {};
  if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) providers.google = new OidcProvider({ name: 'google', issuer: 'https://accounts.google.com', issuers: ['https://accounts.google.com', 'accounts.google.com'], clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET, redirectUri: publicUrl + '/auth/google/callback', scope: 'openid profile' });
  if (env.NEON_CLIENT_SECRET) providers.neon = new OidcProvider({ name: 'neon', issuer: env.NEON_ISSUER || 'https://freestudyresources.org', clientId: env.NEON_CLIENT_ID || 'clash-of-strudels', clientSecret: env.NEON_CLIENT_SECRET, redirectUri: publicUrl + '/auth/neon/callback', scope: 'openid profile' });
  const store = env.DATABASE_URL ? postgresStore(env.DATABASE_URL) : memoryStore();
  const api = createApi({ store, providers, publicUrl, trustProxy: publicUrl.startsWith('https://') });
  return { api, store, providers, publicUrl };
}
module.exports = { buildFromEnv };
