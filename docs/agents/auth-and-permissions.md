# Auth & Permissions

Read this when touching login/logout/session flow, password reset, user roles, route protection, or any feature that exposes user-specific data/actions.

## Scope / owning areas
- Backend: `backend/routes/api.php`, `backend/app/Http/Controllers/Api/AuthController.php`, `backend/app/Http/Middleware/EnsureSuperAdmin.php`, `backend/app/Models/User.php`, `backend/bootstrap/app.php`, `backend/config/auth.php`, `backend/config/cors.php`, `backend/config/sanctum.php` (if present).
- Frontend: `frontend/src/lib/api.ts`, `frontend/src/lib/auth.ts`, `frontend/src/components/AuthGuard.tsx`, `frontend/src/app/login/page.tsx`, `frontend/src/app/forgot-password/page.tsx`, `frontend/src/app/reset-password/page.tsx`.

## Authentication model (actual)
- Auth is **Laravel Sanctum SPA cookie/session auth** (not token-in-localStorage).
- Backend uses `web` session guard (`config/auth.php`) and `statefulApi()` middleware (`backend/bootstrap/app.php`).
- Frontend MUST call API with `credentials: "include"` and send `X-XSRF-TOKEN` on mutating requests via `frontend/src/lib/api.ts`.
- Frontend MUST call `ensureCsrf()` (GET `/sanctum/csrf-cookie`) before mutating requests; `apiFetch` already does this for non-GET/HEAD/OPTIONS unless `skipCsrf` is true.

## Rules
- MUST keep protected API routes inside `Route::middleware('auth:sanctum')->group(...)` in `backend/routes/api.php`.
- MUST keep public auth endpoints minimal and throttled (`login`, `forgot-password`, `reset-password` currently use `throttle:5,1`).
- MUST NOT expose whether an email exists during password reset. Keep the generic response used by `AuthController::forgotPassword()`.
- MUST regenerate the session on login (`$request->session()->regenerate()`) and invalidate + regenerate token on logout.
- MUST keep password reset session invalidation behavior (database session driver) unless a replacement is implemented and tested.
- MUST validate auth inputs server-side (`AuthController`); never trust frontend-only validation.
- Login identifier is `login` (email/username/phone lookup). If you change this, update both `AuthController::login()` and `frontend/src/lib/auth.ts` + login UI.

## Authorization / roles
- Roles are stored on `users.role` (currently `super_admin`, `user`). See `backend/app/Models/User.php::isSuperAdmin()`.
- Super-admin-only API routes MUST be protected by `middleware('super_admin')` (alias registered in `backend/bootstrap/app.php`, implemented in `backend/app/Http/Middleware/EnsureSuperAdmin.php`).
- MUST enforce authorization on the backend even if the frontend hides UI. Frontend hiding is UX only.
- Frontend admin-only nav/pages MUST check `user.role === "super_admin"` (see `DashboardShell` and `frontend/src/app/dashboard/users/page.tsx`) but this is not sufficient alone.

## Invariants (do not break)
- A super admin MUST NOT be able to delete their own account via user management.
- The last `super_admin` MUST NOT be deleted or demoted. Preserve the guardrails in `UserController::update/destroy` and the feature tests.
- `GET /api/user` returns `{ user: ... }` for the authenticated session; `frontend/src/lib/auth.ts::getUser()` relies on this shape and treats 401 as unauthenticated.

## Frontend auth UX rules
- Protected pages MUST be wrapped in `AuthGuard` (`frontend/src/components/AuthGuard.tsx`) which redirects unauthenticated users to `/login`.
- Login page MUST redirect already-authenticated users to `/dashboard`.
- Auth/session failures MUST show a clear user-facing message (use `getErrorMessage`); do not swallow errors silently except the intentional 401 -> null in `getUser()`.

## Checklist
- [ ] Backend route is behind correct middleware (`auth:sanctum`, `super_admin` as needed).
- [ ] Frontend uses `apiFetch` (not ad-hoc fetch) so CSRF/cookies/JSON handling stay consistent.
- [ ] Validation exists server-side; error messages are safe (no user enumeration/leaky details).
- [ ] Role/UI gating matches backend authorization.
- [ ] Relevant auth/user-management tests updated/passing.
