# Deploying Clash of Strudels (Render + Porkbun)

Never paste secrets into chat, commits or files. They go only into Render's Environment tab.

## 1. Code on GitHub
Repository: `clash-of-strudels` (private is fine). `.gitignore` already keeps saves, backups, art sources, `tools/.env.local` and `node_modules` out of the repo.

## 2. Database
Render dashboard > New > PostgreSQL (name `clash-of-strudels-db`, same region as the web service). Copy its **Internal Database URL** later into `DATABASE_URL`. The server creates its own tables (`cos_users`, `cos_sessions`, `cos_oauth_states`, `cos_villages`) on first start. Free Render databases expire, so pick a paid one for real players.

## 3. Web service
Render > New > Blueprint (reads `render.yaml`) or New > Web Service: Node, build `npm install`, start `node server.cjs`, health check `/healthz`. Then open the service > Environment and set:
| Variable | Value |
|---|---|
| NODE_ENV | production |
| PUBLIC_URL | https://clash-of-strudels.freestudyresources.org |
| DATABASE_URL | the Internal Database URL from step 2 |
| NEON_CLIENT_ID | clash-of-strudels |
| NEON_ISSUER | https://freestudyresources.org |
| NEON_CLIENT_SECRET | the secret you created in Neon AI > Settings > Developer |
| GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET | optional, from Google Cloud (see below) |
The Google and Neon buttons only work when their variables exist; otherwise they show greyed out.

## 4. Domain (Porkbun)
Render service > Settings > Custom Domains > add `clash-of-strudels.freestudyresources.org`. Render shows a CNAME target (something like `clash-of-strudels.onrender.com`). In Porkbun > Domain Management > freestudyresources.org > DNS > add record: Type CNAME, Host `clash-of-strudels`, Answer = the target Render showed. Wait for Render to show the certificate as issued.

## 5. Google sign-in (optional, do later)
Google Cloud Console > APIs & Services > Credentials > OAuth client ID (Web). Authorized redirect URI: `https://clash-of-strudels.freestudyresources.org/auth/google/callback` (add `http://localhost:5173/auth/google/callback` for local tests). Put the client id and secret in Render's Environment tab.

## 6. Check
Open `/healthz` (should say ok), then the game, then "Continue with Neon AI".

## Local testing without a database
`node server.cjs` uses in-memory storage (accounts are lost on restart). To try Neon sign-in locally set `PUBLIC_URL=http://localhost:5173`, `NEON_CLIENT_SECRET` and run on port 5173.
