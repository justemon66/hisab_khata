# Auth + Dashboard Shell Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Sanctum SPA cookie/session auth (login, logout, password reset) and a protected professional dark-ledger dashboard shell to Hisab Khata.

**Architecture:** Laravel 13 backend exposes stateful `/api/*` auth endpoints using Sanctum SPA (session cookies + CSRF), with Laravel password broker for reset. Next.js 16 App Router frontend uses a small fetch client (`credentials: include`, CSRF bootstrap) and client-side auth guard/pages styled with DESIGN.md tokens as global CSS variables.

**Tech Stack:** PHP 8.3, Laravel 13, Sanctum, PHPUnit; Next.js 16, React 19, TypeScript, Tailwind v4.

**Spec:** `docs/superpowers/specs/2026-12-19-auth-dashboard-design.md`

## Global Constraints

- Auth: Laravel Sanctum SPA cookie/session only. No JWT. No personal access tokens / no `personal_access_tokens` migration.
- Login accepts single `login` field (email OR username OR phone) + password. Same generic invalid-credentials error (no enumeration).
- Seeded owner (`owner@hisabkhata.local` / `owner` / `01700000000` / password `password`) only in `local` and `testing`; `DatabaseSeeder` guards with `app()->environment(['local','testing'])`; seeder uses `User::updateOrCreate(...)` and hashed password.
- Login validation must not use `email:dns` (allow `.local`). `login` is a required string (not forced to email format). Throttle `login`, `forgot-password`, `reset-password`.
- Forgot-password always returns the same generic success response (no user enumeration); do not leak existence via status/message.
- Dashboard is static shell/empty states only (`৳0` / "No entries yet"); no backend summary endpoint.
- DESIGN.md dark ledger theme applied globally (layout/font/globals/metadata). Tokens centralized in CSS variables / Tailwind theme.

## Review Focus

- SPA auth breaks with 401/419 because `/api/*` not stateful or CORS/CSRF/env domains mismatch (`SANCTUM_STATEFUL_DOMAINS`, `SESSION_DOMAIN`, `supports_credentials`, allowed origin). Expected: login sets session cookie and `GET /api/user` returns the user.
- Login identifier lookup wrong (email vs username vs phone) or leaks which identifier exists. Expected: any of the 3 works for the same user; wrong identifier/password returns same generic 422 error.
- Forgot-password leaks account existence (different message/status/early return). Expected: same generic 200 response for known and unknown email.
- Reset-password accepts invalid/expired token or leaves old sessions active. Expected: invalid/expired -> 422 clear error; success resets password and invalidates old sessions, then frontend sends user to login.
- Auth guard redirect loop / flashing protected content. Expected: unauth -> `/login`, authed -> `/dashboard`, no loop.
- Frontend forgets CSRF bootstrap/header or `credentials: 'include'`. Expected: mutating auth requests include cookie+`X-XSRF-TOKEN` and succeed.

## File Structure

- Create: `backend/app/Http/Controllers/Api/AuthController.php` — login/logout/user/forgot/reset handlers (JSON).
- Create: migration to add nullable unique `username`, `phone` to `users`.
- Create: `backend/routes/api.php` — auth API routes + throttle.
- Modify: `backend/bootstrap/app.php` — register `api` routes + `$middleware->statefulApi()`.
- Modify: `backend/app/Providers/AppServiceProvider.php` — reset-password URL points to frontend.
- Create: `backend/config/cors.php` (publish/config) — credentials + localhost origin.
- Modify: `backend/.env.example` (and local `.env` values as needed) — Sanctum/session/frontend/mail keys.
- Create: `backend/database/seeders/OwnerSeeder.php` — idempotent local/testing owner.
- Modify: `backend/database/seeders/DatabaseSeeder.php` — env-guarded owner seed.
- Create: `backend/tests/Feature/Auth/AuthenticationTest.php` — login/logout/me/throttle/validation.
- Create: `backend/tests/Feature/Auth/PasswordResetTest.php` — forgot/reset behavior.
- Modify: `frontend/src/app/globals.css` — DESIGN.md tokens + dark base styles.
- Modify: `frontend/src/app/layout.tsx` — Inter font, metadata, dark body.
- Create: `frontend/src/lib/api.ts` — API base, csrf cookie, fetch wrapper.
- Create: `frontend/src/lib/auth.ts` — user type + auth helpers (`getUser`, `login`, `logout`).
- Create: `frontend/src/components/AuthCard.tsx` — shared auth layout/card.
- Create: `frontend/src/components/AuthGuard.tsx` — client redirect guard.
- Create: `frontend/src/app/login/page.tsx` — login form.
- Create: `frontend/src/app/forgot-password/page.tsx` — forgot form.
- Create: `frontend/src/app/reset-password/page.tsx` — reset form.
- Create: `frontend/src/app/dashboard/page.tsx` — protected dashboard shell.
- Modify: `frontend/src/app/page.tsx` — redirect to dashboard/login flow.

### Task 1: Backend Sanctum SPA foundation

**Files:**
- Modify: `backend/composer.json` (via composer), `backend/bootstrap/app.php`, `backend/app/Providers/AppServiceProvider.php`
- Create: `backend/routes/api.php`, `backend/config/sanctum.php` (vendor publish), `backend/config/cors.php`
- Modify: `backend/.env.example`, `backend/.env` (local), `backend/config/app.php`

**Interfaces:**
- Produces: stateful API routing (`/api/*`) with Sanctum SPA middleware; `POST /api/login|logout|forgot-password|reset-password`, `GET /api/user`.
- Produces: frontend reset URL = `${FRONTEND_URL}/reset-password?token=...&email=...`.

- [ ] **Step 1: Install Sanctum and publish config**
  Run: `cd backend && composer require laravel/sanctum:^4.0 --no-interaction`
  Then: `php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider" --no-interaction` (creates `config/sanctum.php`; do NOT run/publish personal access token migration).

- [ ] **Step 2: Wire bootstrap/app routing + stateful API**
  Edit `backend/bootstrap/app.php` to include `api: __DIR__.'/../routes/api.php',` in `withRouting(...)` and call `$middleware->statefulApi();` inside `withMiddleware(...)`. Keep existing JSON exception rendering.

- [ ] **Step 3: Add CORS + env keys**
  Create `backend/config/cors.php` (or publish) with:
  - `paths` includes `api/*`, `sanctum/csrf-cookie`, `login`, `logout`
  - `allowed_origins` = `[env('FRONTEND_URL', 'http://localhost:3000'), 'http://127.0.0.1:3000']`
  - `supports_credentials` = `true`
  Set in `.env`/`.env.example`: `FRONTEND_URL=http://localhost:3000`, `SANCTUM_STATEFUL_DOMAINS=localhost:3000,127.0.0.1:3000`, `SESSION_DOMAIN=localhost`, `SESSION_SAME_SITE=lax`, `MAIL_MAILER=log`.

- [ ] **Step 4: Set reset URL in AppServiceProvider**
  In `AppServiceProvider::boot()`: `ResetPassword::createUrlUsing(fn ($notifiable, string $token) => rtrim(config('app.frontend_url', env('FRONTEND_URL','http://localhost:3000')), '/').'/reset-password?token='.$token.'&email='.urlencode($notifiable->getEmailForPasswordReset()));` (add `use Illuminate\Auth\Notifications\ResetPassword;`). Add `frontend_url` to `config/app.php` if missing (`env('FRONTEND_URL','http://localhost:3000')`).

- [ ] **Step 5: Verify foundation boots**
  Run: `cd backend && php artisan about --json | head -c 200` (or `php artisan route:list` after routes added) and `php artisan test --testsuite=Unit` (smoke).
  Expected: commands exit 0.

- [ ] **Step 6: Commit**
  `git add backend && git commit -m "feat(backend): configure sanctum spa foundation"`

### Task 2: Auth API endpoints (login/logout/me/forgot/reset)

**Files:**
- Create: `backend/app/Http/Controllers/Api/AuthController.php`
- Create: `backend/routes/api.php`
- Modify: `backend/app/Models/User.php` (only if needed; avoid)

**Interfaces:**
- Consumes: Task 1 stateful API + Sanctum config.
- Produces:
  - `POST /api/login` body `{login,password}` (`login` = email|username|phone) -> `200 {user}` or `422` validation / invalid credentials (generic message); regenerates session.
  - `POST /api/logout` auth:sanctum -> `204`; invalidates session + regenerates token.
  - `GET /api/user` auth:sanctum -> `200 {user}` / `401`.
  - `POST /api/forgot-password` body `{email}` -> always `200 {message:"If that email exists, a reset link has been sent."}` (generic, no enumeration), throttled.
  - `POST /api/reset-password` body `{token,email,password,password_confirmation}` -> `200 {message:...}` on success; invalid/expired -> `422 {message/email error}`.

- [ ] **Step 1: Write failing feature tests (auth)**
  Create `backend/tests/Feature/Auth/AuthenticationTest.php` covering:
  - login success with email returns user + authenticates session (`/api/login` then `/api/user` 200).
  - login success with username works; login success with phone works.
  - login wrong password / unknown identifier returns 422 generic error and guest.
  - `/api/user` unauthenticated returns 401.
  - logout invalidates session (subsequent `/api/user` 401).
  - login validation rejects missing fields; `login` accepts `.local` email value (no dns rule).

- [ ] **Step 2: Run tests to verify they fail**
  Run: `cd backend && php artisan test --filter=AuthenticationTest`
  Expected: FAIL (routes/controller missing).

- [ ] **Step 3: Implement AuthController + routes**
  Create `AuthController` with methods:
  - `login(Request $r)`: validate `login => ['required','string']`, `password => ['required','string']`; resolve user where `email = login OR username = login OR phone = login` (limit 1); verify password with `Hash::check`; on fail throw ValidationException with message `These credentials do not match our records.` (same for unknown/wrong); `Auth::login($user); $r->session()->regenerate(); return response()->json(['user'=>$r->user()]);`
  - `logout(Request $r)`: `Auth::guard('web')->logout(); $r->session()->invalidate(); $r->session()->regenerateToken(); return response()->noContent();`
  - `user(Request $r)`: `return response()->json(['user'=>$r->user()]);`
  - `forgotPassword(Request $r)`: validate email (`required|email:rfc`); call `Password::sendResetLink($r->only('email'))`; ALWAYS return generic success JSON 200 regardless of broker result (no enumeration).
  - `resetPassword(Request $r)`: validate token/email/password confirmed; `Password::reset(...)` set password Hash::make + setRememberToken(Str::random(60)) + `event(new PasswordReset($user))`; on success return 200 message; on fail return 422 with clear error.
  Routes in `routes/api.php` with middleware:
  - `Route::post('/login',[AuthController::class,'login'])->middleware('throttle:5,1');`
  - `Route::post('/forgot-password',[AuthController::class,'forgotPassword'])->middleware('throttle:5,1');`
  - `Route::post('/reset-password',[AuthController::class,'resetPassword'])->middleware('throttle:5,1');`
  - `Route::middleware('auth:sanctum')->group(fn()=>{ Route::get('/user',...); Route::post('/logout',...); });`

- [ ] **Step 4: Run tests to verify they pass**
  Run: `cd backend && php artisan test --filter=AuthenticationTest`
  Expected: PASS.

- [ ] **Step 5: Commit**
  `git add backend/app/Http/Controllers/Api/AuthController.php backend/routes/api.php backend/tests/Feature/Auth/AuthenticationTest.php && git commit -m "feat(backend): add auth api endpoints"`

### Task 3: Password reset tests + behavior hardening

**Files:**
- Create: `backend/tests/Feature/Auth/PasswordResetTest.php`
- Modify: `backend/app/Http/Controllers/Api/AuthController.php` (only if tests expose gap)

**Interfaces:**
- Consumes: Task 2 endpoints + Task 1 reset URL.
- Produces: verified reset flow (generic forgot response, 422 invalid token, success resets password).

- [ ] **Step 1: Write failing feature tests (password reset)**
  Create `PasswordResetTest.php` covering:
  - forgot-password with existing email returns 200 generic message and sends reset notification.
  - forgot-password with unknown email returns SAME 200 generic message (no enumeration) and sends nothing.
  - reset-password with valid token updates password and returns 200.
  - reset-password with invalid/expired token returns 422 with clear error.

- [ ] **Step 2: Run tests to verify they fail/pass as expected**
  Run: `cd backend && php artisan test --filter=PasswordResetTest`
  Expected: initially FAIL until behavior matches (esp. generic response).

- [ ] **Step 3: Adjust controller minimally**
  Ensure forgot-password never branches response by broker status (always generic 200). Ensure reset invalid returns 422. Keep throttles.

- [ ] **Step 4: Run tests to verify they pass**
  Run: `cd backend && php artisan test --filter=PasswordResetTest && php artisan test --testsuite=Feature`
  Expected: PASS.

- [ ] **Step 5: Commit**
  `git add backend/tests/Feature/Auth/PasswordResetTest.php backend/app/Http/Controllers/Api/AuthController.php && git commit -m "test(backend): cover password reset flow"`

### Task 4: Owner seeder (local/testing only)

**Files:**
- Create: `backend/database/seeders/OwnerSeeder.php`
- Modify: `backend/database/seeders/DatabaseSeeder.php`
- Test: `backend/tests/Feature/Auth/AuthenticationTest.php` (or small seeder test)

**Interfaces:**
- Produces: `owner@hisabkhata.local` / `password` user available in local/testing seeding; idempotent.

- [ ] **Step 1: Write failing test/assertion**
  Add test (or standalone test) that running seeder in testing creates/updates owner and allows login with `password`.

- [ ] **Step 2: Run test to verify it fails**
  Run: `cd backend && php artisan test --filter=AuthenticationTest`
  Expected: FAIL for new seeder case.

- [ ] **Step 3: Implement seeders**
  `OwnerSeeder`: `User::updateOrCreate(['email' => 'owner@hisabkhata.local'], ['name' => 'Owner', 'username' => 'owner', 'phone' => '01700000000', 'password' => Hash::make('password'), 'email_verified_at' => now()]);`
  `DatabaseSeeder::run()`: guard `if (app()->environment(['local','testing'])) { $this->call(OwnerSeeder::class); }` (no production seed).

- [ ] **Step 4: Run tests to verify pass**
  Run: `cd backend && php artisan test --filter=AuthenticationTest`
  Expected: PASS.

- [ ] **Step 5: Commit**
  `git add backend/database/seeders backend/tests/Feature/Auth/AuthenticationTest.php && git commit -m "feat(backend): add guarded owner seeder"`

### Task 5: Frontend theme foundation (DESIGN.md)

**Files:**
- Modify: `frontend/src/app/globals.css`, `frontend/src/app/layout.tsx`
- Modify: `frontend/src/app/page.tsx` (temporary minimal; final redirect in Task 7)

**Interfaces:**
- Produces: global dark ledger theme tokens and Inter font for all pages.

- [ ] **Step 1: Implement global tokens/layout**
  In `globals.css`: define CSS variables on `:root` for DESIGN.md tokens (`--bg:#141415; --surface:#2e3035; --hairline:#2d2f33; --ink:#f0f2f5; --muted:#9aa1b1; --faint:#53575f; --primary:#00b24b; --secondary:#0075ff; --radius-card:16px; --radius-control:10px;`) and base body styles (bg/text/font). Map to Tailwind `@theme inline` as needed. Remove light-mode media override.
  In `layout.tsx`: switch to Inter (next/font/google) with weights 400-800, set metadata title `Hisab Khata` and description, apply font class + dark background.
  Keep tokens centralized in `globals.css`.

- [ ] **Step 2: Run lint/build check**
  Run: `cd frontend && npm run lint && npm run build`
  Expected: PASS.

- [ ] **Step 3: Commit**
  `git add frontend/src/app/globals.css frontend/src/app/layout.tsx frontend/src/app/page.tsx && git commit -m "feat(frontend): apply dark ledger theme foundation"`

### Task 6: Auth client + auth pages

**Files:**
- Create: `frontend/src/lib/api.ts`, `frontend/src/lib/auth.ts`, `frontend/src/components/AuthCard.tsx`
- Create: `frontend/src/app/login/page.tsx`, `frontend/src/app/forgot-password/page.tsx`, `frontend/src/app/reset-password/page.tsx`

**Interfaces:**
- Consumes: Task 2 API endpoints.
- Produces: `apiFetch(path, init)` (base URL, credentials include, JSON, XSRF header), `ensureCsrf()`, `login/logout/getUser/requestPasswordReset/resetPassword` helpers.
- Produces: working auth pages with inline errors/loading and generic forgot success.

- [ ] **Step 1: Implement API/auth helpers**
  `api.ts`: `API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001'`; `getCookie` for `XSRF-TOKEN` (decodeURIComponent); `ensureCsrf()` fetches `${API_BASE}/sanctum/csrf-cookie` with credentials include; `apiFetch` sets `Accept: application/json`, `Content-Type` for JSON body, `X-XSRF-TOKEN` when cookie exists, `credentials: 'include'`; throw structured error on non-2xx (include status + parsed message/errors).
  `auth.ts`: typed `User {id,name,email}` and functions calling endpoints (`/api/login`, `/api/logout`, `/api/user`, `/api/forgot-password`, `/api/reset-password`) after `ensureCsrf()` for mutating calls.

- [ ] **Step 2: Build AuthCard + pages**
  `AuthCard`: centered brand "Hisab Khata" (and small subtitle) + surface card (`#2e3035`, rounded 16px) + content slot.
  `/login`: single `Email, username, or phone` input + password, primary green submit, inline error, link to `/forgot-password`; on success route to `/dashboard`.
  `/forgot-password`: email input; on submit show generic success message; handle errors gracefully.
  `/reset-password`: read `token`+`email` from search params (Suspense/client), new password + confirmation, submit to API; invalid token error shown; on success show message/link to `/login`.
  All forms: disabled/loading state, accessible labels, keyboard submit.

- [ ] **Step 3: Run lint/build check**
  Run: `cd frontend && npm run lint && npm run build`
  Expected: PASS.

- [ ] **Step 4: Commit**
  `git add frontend/src/lib frontend/src/components/AuthCard.tsx frontend/src/app/login frontend/src/app/forgot-password frontend/src/app/reset-password && git commit -m "feat(frontend): add auth pages and api client"`

### Task 7: Dashboard shell + guard + redirect

**Files:**
- Create: `frontend/src/components/AuthGuard.tsx`, `frontend/src/components/DashboardShell.tsx`
- Create: `frontend/src/app/dashboard/page.tsx`
- Modify: `frontend/src/app/page.tsx`

**Interfaces:**
- Consumes: Task 6 auth helpers.
- Produces: protected `/dashboard` showing user info + logout; `/` redirects.

- [ ] **Step 1: Implement guard and shell**
  `AuthGuard`: client component; on mount call `getUser()`; states `loading|authed|guest`; guest -> `router.replace('/login')`; optional prop to redirect authed away (for auth pages) or require auth. Render nothing/minimal loader until resolved to avoid protected flash.
  `DashboardShell`: sidebar (brand + nav: Dashboard active; Customers/Transactions/Dues disabled/coming-soon) + topbar (title, user name/email, Logout button). Logout calls API then routes to `/login`.
  Summary cards: Total Balance, Total Income, Total Expenses, Total Dues with `৳0` and muted hint. Recent entries table/list empty state "No entries yet" + small CTA note/button (disabled/coming soon) for next step.
  Responsive (stack on mobile).

- [ ] **Step 2: Wire pages**
  `/dashboard/page.tsx`: wrap with guard (require auth) and render shell.
  `/page.tsx`: redirect to `/dashboard` (`redirect('/dashboard')`) so guard handles auth.
  (Optionally add guard to auth pages to bounce authed users to dashboard.)

- [ ] **Step 3: Run lint/build check**
  Run: `cd frontend && npm run lint && npm run build`
  Expected: PASS.

- [ ] **Step 4: Commit**
  `git add frontend/src/components/AuthGuard.tsx frontend/src/components/DashboardShell.tsx frontend/src/app/dashboard frontend/src/app/page.tsx frontend/src/app/login frontend/src/app/forgot-password frontend/src/app/reset-password && git commit -m "feat(frontend): add protected dashboard shell"`

### Task 8: End-to-end verification

**Files:**
- Modify (if needed): env/config files touched above

**Interfaces:**
- Consumes: all previous tasks.

- [ ] **Step 1: Run backend tests**
  Run: `cd backend && php artisan test`
  Expected: PASS (including new auth tests).

- [ ] **Step 2: Run frontend build/lint**
  Run: `cd frontend && npm run lint && npm run build`
  Expected: PASS.

- [ ] **Step 3: Smoke run (manual/compose)**
  Run: `docker compose up -d` (or ensure running), ensure backend migrated/seeded in local (`php artisan migrate --force && php artisan db:seed` in backend container/context), then verify with curl/browser flow:
  - GET csrf cookie + POST login with seeded owner -> 200
  - GET /api/user with cookie -> 200
  - POST logout -> 204 then /api/user 401
  - forgot-password returns generic 200
  Note: if container deps missing (vendor/node_modules), document/run minimal install.

- [ ] **Step 4: Commit any fixes**
  `git add -A && git commit -m "chore: finalize auth dashboard shell"` (only if needed).

## Notes
- No `personal_access_tokens` migration.
- Do not weaken throttles or generic forgot-password response.
- Keep real ledger data out of scope.
