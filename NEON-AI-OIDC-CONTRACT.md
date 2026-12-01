# Neon AI sign-in contract (from the Neon AI session, 1 December 2026)

Status (1 Dec 2026, later): the Neon AI session has BUILT the provider, tested it and pushed it; Render was still deploying, so no real sign-in has been run yet. Both redirect URIs are registered. The client secret is NOT shown in a terminal: after the deploy is live, the owner opens Neon AI Settings > Developer > "Sign in with NEON AI" > "Create the secret", copies it once, and puts it straight into the game server environment variables (Neon AI stores only a hash). Wait for the Neon AI session to confirm the live endpoints and send the final values before testing.

## Plan
Authorization code flow with PKCE. The game's server swaps the code for a signed ID token server to server, verifies it against Neon AI's public key (JWKS), then makes its own session keyed on `sub`. The game never sees a password or a Neon AI cookie.

## Values (to be created on Neon AI)
| Item | Value |
|---|---|
| Issuer | https://freestudyresources.org |
| Discovery | /.well-known/openid-configuration |
| Authorize / Token / Userinfo | /oauth/authorize, /oauth/token, /oauth/userinfo |
| JWKS | /.well-known/jwks.json |
| Client id | clash-of-strudels (confidential client, PKCE also required) |
| Client secret | generated at registration, goes ONLY into the game server's environment variables |
| Scopes | `openid profile` (do not request `email`) |
| ID token | RS256 or ES256 with `kid`; claims iss, sub, aud, iat, exp (10 min), nonce, auth_time, preferred_username, picture, email_verified |
| Redirect URIs | https://clash-of-strudels.freestudyresources.org/auth/neon/callback and http://localhost:5173/auth/neon/callback |

## Facts that affect the game
- `sub` will be a new random `public_id`, NOT the integer user id (ids can repeat after past table resets). Key all game data on `sub`.
- Some Neon AI accounts have no email; never require one. Sign-ups on Neon AI are closed (approval needed).
- Users must be 16+ (Neon AI terms); the game inherits that.
- No ban flag exists yet; Neon AI will add `disabled_at`. Game must handle `invalid_grant`, a missing user at userinfo, or disabled: show "This NEON AI account isn't available" and end the game session. Re-check userinfo at sign-in and periodically.
- The kill switch returns 503 on every route, including /oauth/*: show "NEON AI is offline".
- OAuth is answered only on the canonical host https://freestudyresources.org.
- The privacy policy needs a line about sharing username and avatar with the game.

## Open items
- Game production domain DECIDED: https://clash-of-strudels.freestudyresources.org (a subdomain of the Neon AI domain; needs a Render custom domain plus a CNAME at the DNS host). Neon AI cookie has no Domain attribute, so it is not shared with this subdomain.
- Neon AI work not started.
