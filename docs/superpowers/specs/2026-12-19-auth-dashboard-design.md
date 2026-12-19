# Hisab Khata - Auth + Dashboard Shell (Design)

## Intent
Hisab Khata ekta personal/business ledger app (income/expenses, balances, customers track korar jonno). Ei pass-er goal: professional design-e login, logout, password reset, ar ekta protected dashboard shell toiri kora, jekhane accounting summary dekhano hobe (totals, recent entries, dues). Real ledger data/CRUD ei pass-er scope-e nai.

## Scope (A)
**In scope**
- Login (email / username / phone number + password)
- Logout
- Password reset (forgot password + reset via token link)
- Protected dashboard shell with summary UI (zero/empty states)
- DESIGN.md visual tokens follow kora (global dark ledger theme)

**Out of scope (next pass)**
- Customer/transaction/due CRUD
- Real totals calculation from DB data
- Registration, email verification, roles/teams
- Mobile app / third-party API clients

## Decisions (approved)
- Auth: **Laravel Sanctum SPA (cookie/session-based)**. JWT use kora hobe na.
- Reason: first-party Next.js (`localhost:3000`) + Laravel (`localhost:8001`) app; httpOnly session cookie + CSRF safer/simple; Laravel built-in password reset flow-er sathe direct fit.
- Dashboard data: static shell/empty states only (real data pore). No backend summary endpoint ei pass-e.
- Design direction: `DESIGN.md` tokens follow kore pura app dark professional ledger theme.
- Seeded login credential (confirmed): `owner@hisabkhata.local` / `password`.
- Login identifier: **email, username, ba phone number** — ei 3tar jekono ekta diye login kora jabe (single `login` field).

## Conditions (must follow)
- Seeder shudhu `local` and `testing` environment-e run hobe (production-e kokhono na). `DatabaseSeeder`-e environment guard thakbe:
  ```php
  if (app()->environment(['local', 'testing'])) {
      $this->call(OwnerSeeder::class);
  }
  ```
- Seeder idempotent hobe: `User::updateOrCreate(['email' => 'owner@hisabkhata.local'], [...])`.
- Password hashed hobe (`Hash::make('password')` / model cast).
- Login validation-e `email:dns` use kora jabe na (`.local` TLD issue). `login` field string hisebe accept hobe (email/username/phone).
- Throttle lagbe: login, forgot-password, reset-password (brute-force/enumeration/timing risk komate).
- Sanctum SPA cookie/session auth: personal access token use kora hobe na; `personal_access_tokens` migration run kora lagbe na.

## Approach (chosen) + alternatives
**Chosen: Sanctum SPA cookie/session**
- Pros: secure default for same-product web app, no token-in-localStorage, simple logout/session invalidation, fits Laravel password broker.
- Tradeoff: CSRF cookie/bootstrap step + correct CORS/credentials config lagbe.

**Alternative: JWT (rejected for now)**
- Pros: stateless, easy for third-party/mobile.
- Cons: token storage/refresh/blacklist complexity; overkill for this first-party web scope.

## Backend design (Laravel)
- Install/configure Sanctum (SPA mode). `config/sanctum.php` publish/config as needed.
- `bootstrap/app.php`: enable API routing (`api: __DIR__.'/../routes/api.php'`), add `$middleware->statefulApi();` (Laravel 11+), keep JSON error rendering for `api/*`.
- `routes/api.php`:
  - `POST /api/login` — validate `login` (string, required) + `password`; throttle (e.g. 5/min); identify user by `email` OR `username` OR `phone` (match the provided login value), verify password, `Auth::login` + `$request->session()->regenerate()`, return user. No `email:dns` rule.
  - `POST /api/logout` — auth required (`auth:sanctum`), logout, invalidate session, regenerate CSRF token.
  - `GET /api/user` — auth required (`auth:sanctum`), return current user.
  - `POST /api/forgot-password` — throttle, validate email, trigger password broker; **always return same generic success response** whether email exists or not (no user enumeration). Response time similar rakhar chesta (no early "user not found" reveal).
  - `POST /api/reset-password` — throttle, validate token/email/password, reset password; invalid/expired token -> 422 with clear error; success -> reset password + remember token regen + invalidate old sessions where appropriate, return success. Frontend success-er por login page-e pathabe.
- CORS (`config/cors.php`): `supports_credentials => true`, `allowed_origins` includes `http://localhost:3000` (and 127.0.0.1 as needed), proper paths.
- `.env`/config: `SANCTUM_STATEFUL_DOMAINS=localhost:3000,127.0.0.1:3000`, `SESSION_DOMAIN=localhost` (dev), `SESSION_DRIVER=database`/cookie per existing setup, `FRONTEND_URL=http://localhost:3000`.
- Password reset notification URL frontend page-e point korbe: `http://localhost:3000/reset-password?token=...&email=...` (FRONTEND_URL env-based).
- Dev mail: `MAIL_MAILER=log` (reset link `storage/logs`-e jabe).
- Use existing `users` table/model; no new domain tables. No personal access token migration needed.

## Frontend design (Next.js App Router)
- Routes/pages:
  - `/login` — login (email/username/phone) + password form, error state, link to forgot password.
  - `/forgot-password` — email form, generic success/error message.
  - `/reset-password` — token+email (from query) + new password/confirm form.
  - `/dashboard` — protected page.
  - `/` — redirect to `/dashboard` (guard will send unauth to `/login`).
- Auth client (`src/lib/...`): base URL `NEXT_PUBLIC_API_URL` (`http://localhost:8001`), `credentials: 'include'`, `Accept: application/json`.
  - `GET /sanctum/csrf-cookie` call korbe before POST login/forgot/reset/logout as needed.
  - `X-XSRF-TOKEN` header set korbe (cookie theke decode kore) on mutating requests.
- Auth guard: check `/api/user`; unauth -> `/login`, auth visiting auth pages -> `/dashboard`. Simple client-side guard/layout enough for this shell.
- Logout action in dashboard topbar/sidebar.

## UI / Visual (follow DESIGN.md)
- Tokens (DESIGN.md, ledger UI te apply):
  - Canvas/bg: `#141415`, surface/cards: `#2e3035`, hairline: `#2d2f33`.
  - Text: `#f0f2f5` (ink), muted `#9aa1b1`, faint `#53575f`.
  - Primary action: `#00b24b` (text white). Secondary/accent: `#0075ff`.
  - Font: Inter; weights 600-800 for headings/UI.
  - Radius: cards 16px, buttons/inputs 8-12px.
- Global theme replace: layout/font/globals/metadata update hobe jate pura app dark ledger theme follow kore. Design tokens CSS variables / Tailwind theme-e ek jaygay thakbe.
- Auth pages: centered brand "Hisab Khata" + subtitle, clean dark card form, primary green submit button, inline validation/error, links.
- Dashboard layout:
  - Sidebar (brand + nav: Dashboard active; Customers/Transactions/Dues as disabled/coming-soon placeholders) + topbar (page title, user name/email, Logout button).
  - Summary cards (4): **Total Balance**, **Total Income**, **Total Expenses**, **Total Dues** — show `৳0` / `0` with neutral empty-state hint.
  - "Recent entries" section: table/list shell with empty state ("No entries yet") + useful CTA for next step (e.g. add entry / coming soon).
  - Responsive: stacks on small screens.
- Tone: professional, clean, ledger-appropriate.

## Error handling / edge cases
- Invalid login (unknown identifier or wrong password) -> clear inline error, no crash (same generic message, no user enumeration).
- Unauthenticated dashboard access -> redirect to login.
- Forgot password: always generic success message (no user enumeration), similar response timing.
- Reset password: invalid/expired token -> clear 422 error; success -> redirect to login.
- Loading/disabled states on submit buttons.

## Testing / verification
- Backend: feature tests for login success/fail, logout, user fetch auth guard, forgot/reset password flow (notification/token), throttle presence where practical.
- Frontend: manual smoke flow (login, dashboard guard, logout, forgot/reset pages render + submit states); build/lint pass.
- Verify end-to-end with running compose services.

## Out of scope / follow-ups
- Real ledger models (customers, transactions, dues) + CRUD and dashboard real totals.
- Registration/profile, email verification.
- Mailpit/service for real email inbox in dev (optional).
- Role-based access / multi-user business workspace.

## Next steps
- Production-e first owner user create korar jonno pore ekta choto artisan command add kora jabe (e.g. `php artisan make:owner`) — ei pass-er scope-e na.
