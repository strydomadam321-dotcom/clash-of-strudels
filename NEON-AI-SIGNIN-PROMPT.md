# Prompt for the Claude session that built Neon AI

I'm adding a "Continue with Neon AI" sign-in button to my browser game, Clash of Strudels. The game will have its own backend and database, hosted separately from Neon AI (https://freestudyresources.org). I want players to sign in with their existing Neon AI account. I cannot see how your auth works from the game side, so please answer the questions below from the Neon AI code and tell me what, if anything, must be added to Neon AI. Do not paste any secret values, only names and structure.

1. Auth stack: what handles accounts and sessions today (framework, library, hosted auth service, database), and how are sessions stored (cookie name and flags, JWT, server session)?
2. Accounts: what identifies a user (id format, username, email), is email verified, and can a user sign in with Google or with username and password? Is Google linked to the same account record?
3. Is there any existing OAuth2/OpenID Connect provider, "sign in with Neon AI" flow, or API token endpoint that another site could use? If not, what is the smallest safe way to add one (authorization code flow with PKCE, signed ID token verified with a public key)? Please propose the exact endpoints, scopes and claims (user id, username, avatar, email-verified), plus how a third party registers as a client with a redirect URI.
4. Security: how do you prevent open redirects, CSRF and token replay in the current login? What would be needed for the game's server to verify a Neon AI sign-in without ever seeing the user's password?
5. Hosting and domains: where is Neon AI deployed, can it expose new routes such as /oauth/authorize and /oauth/token, and are there CORS or cookie-domain constraints if the game lives on a different domain?
6. Account rules: are there limits that matter here (age rules, bans, deleted accounts, rate limits), and how should the game react if an account is banned or deleted?
7. Effort: what files would change in Neon AI to support this, and what should I test?

Please answer as a short written plan first, then list the exact values the game's backend will need (issuer URL, authorize URL, token URL, JWKS or public key URL, client id and redirect URIs to register).
