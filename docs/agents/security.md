# Security

Read this when touching auth, user data, forms, API endpoints, dependencies, configuration, or anything exposed to the browser/network.

## Threat model (current)
- This is a ledger app with authenticated users and role-based admin actions.
- Main risks today: broken authz, session/CSRF misconfiguration, password/reset weaknesses, user enumeration, mass assignment, leaking sensitive data, and unsafe deployment/debug config.

## Rules
- MUST enforce authorization server-side for every protected action. Never rely on hidden UI alone.
- MUST validate and constrain all input server-side (type, length, format, uniqueness, allowed values).
- MUST keep CSRF/session protections intact for Sanctum SPA auth:
  - `statefulApi()` enabled in backend middleware
  - frontend uses `credentials: "include"` and `X-XSRF-TOKEN` for mutating requests
  - CORS allows only intended origins and `supports_credentials=true`
- MUST NOT leak secrets or sensitive internals in responses/logs/UI. Keep debug off in production.
- MUST keep password handling safe: hashed passwords, minimum length rules, no plaintext password storage/logging.
- MUST preserve anti-enumeration behavior for forgot-password responses.
- MUST protect against mass assignment by keeping model `$fillable` explicit and only saving validated fields.
- MUST keep last-super-admin and self-delete protections.
- SHOULD use throttling for auth/reset endpoints; add throttling for new abuse-prone public endpoints.

## Data exposure
- Only return fields the client needs (UserController already limits selected/returned fields).
- Never expose `password`, `remember_token`, or internal-only fields.
- Be careful with error messages; return user-safe messages.

## Config / environment
- Do not commit real secrets. `.env` files exist locally; treat them as sensitive.
- Production MUST use strong `APP_KEY`, `APP_DEBUG=false`, correct `APP_URL`/`FRONTEND_URL`, and correct `SANCTUM_STATEFUL_DOMAINS`/CORS origins.
- Docker compose defaults are for local dev (e.g., default DB password `secret`); do not reuse defaults in production.

## Frontend safety
- Do not use `dangerouslySetInnerHTML` unless there is a vetted, sanitized reason.
- Do not store auth tokens in localStorage/sessionStorage; current cookie-session model is the intended design.
- Escape/encode untrusted content by default (React does this for normal rendering).

## Checklist
- [ ] Authz enforced server-side.
- [ ] Inputs validated; mass assignment constrained.
- [ ] No secrets/sensitive fields leaked.
- [ ] CSRF/cookies/CORS still correct for SPA auth.
- [ ] Password/reset flows remain safe and non-enumerating.
