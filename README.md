# Google OAuth Login (Core PHP + MySQL)

A self-contained Google sign-in flow: login page → Google OAuth → callback → dashboard → logout.

## Setup

1. **Create the database**
   ```sql
   -- run schema.sql against your MySQL database
   mysql -u youruser -p yourdb < schema.sql
   ```

2. **Configure secrets**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` with your real DB credentials and Google OAuth client ID/secret.
   **Never commit `.env`** — it's already in `.gitignore`.

3. **Google Cloud Console**
   - Create an OAuth 2.0 Client ID (Web application) at https://console.cloud.google.com/apis/credentials
   - Add an authorized redirect URI matching `GOOGLE_REDIRECT_URI` in your `.env`, e.g.
     `https://yourdomain.com/auth/google_callback.php`
   - Enable the "Google People API" or use the default OpenID Connect scopes (`openid email profile`).
   - 
   - 847128797052-ihhnqp02ub3nck7nufi6p6aikot39ttv.apps.googleusercontent.com

4. **Deploy**
   - Point your web root at this folder.
   - Make sure HTTPS is enabled in production (session cookies are marked `secure` automatically when HTTPS is detected).
   - PHP 8.1+ recommended (uses `never` return type and `str_contains`/`str_starts_with`).

5. **Visit `index.php`** and click "Login With Google".

## What was added on top of the original spec

The original code was functional but had a few gaps that matter once this is live on the internet:

- **Secrets moved to `.env`** instead of being hardcoded in `config.php`. `config/env.php` is a tiny loader, no Composer dependency needed.
- **CSRF `state` is now single-use and time-limited (10 min).** The original generated the state once and reused it for the lifetime of the session, so it didn't actually rotate per login attempt. `generate_oauth_state()` / `consume_oauth_state()` fix this.
- **Output escaping (`e()` / `htmlspecialchars`)** on every value that comes from the database or from Google (`name`, `email`, `picture`, `last_login`) — the original printed these raw, which is an XSS risk since `name`/`picture` are technically attacker-influenced (a malicious Google account could set its display name to a `<script>` tag).
- **cURL error handling.** The original assumed `curl_exec()` always succeeds and the JSON always has the expected shape. Network failures, timeouts, or Google API errors now fail gracefully with a logged reason instead of either a fatal `die()` with a blank page or a silent null-pointer.
- **Secure session cookie flags**: `httponly`, `samesite=Lax`, and `secure` (auto-detected from HTTPS) are set before `session_start()`.
- **Idle session timeout** (30 min) on the dashboard, plus a check for the case where the session survives but the user row no longer exists.
- **`mysqli` exceptions enabled** (`MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT`) so DB errors throw instead of failing silently or leaking SQL errors to the page.
- **`.htaccess`** to block direct web access to `.env` and `schema.sql` if deployed on Apache, and to turn off `display_errors` (prevents leaking stack traces/paths to users — make sure logging still goes to `error_log` instead).
- **Login error messaging**: instead of a bare `die("...")` on failure, the user is redirected back to the login page with a friendly, escaped error message; details go to the server error log instead.
- **Re-link detection**: if an existing email gets a new `google_id`, it's logged — useful for spotting anomalies, since email ownership can change hands.
- **`login_attempts` table** included in `schema.sql` (optional) if you want to add rate limiting per IP later — not wired up by default to keep the flow simple, but the structure is there.

## Things to consider adding later (not included, to keep this focused)

- **Rate limiting / brute-force protection** on the callback endpoint (the `login_attempts` table is a starting point).
- **ID token verification** (`id_token` from the token response, verified via Google's JWKS) instead of relying solely on the `userinfo` endpoint — more robust against certain token-substitution attacks, but adds JWT-verification complexity.
- **Composer + `google/apiclient`** if you want to abstract away the raw cURL calls and get token refresh, offline access, etc.
- **CSP headers** to further reduce XSS blast radius.

## File structure

```
google-login/
├── .env.example
├── .gitignore
├── .htaccess
├── schema.sql
├── index.php
├── dashboard.php
├── config/
│   ├── config.php
│   ├── db.php
│   └── env.php
├── auth/
│   ├── google_login.php
│   ├── google_callback.php
│   └── logout.php
└── assets/        (empty — drop your own CSS/JS here if needed)
```
