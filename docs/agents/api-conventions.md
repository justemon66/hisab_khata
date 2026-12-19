# API Conventions (Laravel)

Read this when adding or changing backend API endpoints, request validation, JSON responses, or the frontend API client.

## Scope / owning areas
- Routes: `backend/routes/api.php` (API routes are registered under `/api` via `backend/bootstrap/app.php`).
- Controllers: `backend/app/Http/Controllers/Api/*`.
- Frontend client: `frontend/src/lib/api.ts` and feature wrappers like `frontend/src/lib/auth.ts`, `frontend/src/lib/users.ts`.

## Routing & controllers
- MUST register API endpoints in `backend/routes/api.php` (not `web.php`) unless the feature is truly web-only.
- SHOULD use resourceful controllers for CRUD (`Route::apiResource('users', UserController::class)` pattern).
- Group routes by middleware (`auth:sanctum`, `super_admin`) to make authorization obvious.
- Keep route names/paths RESTful and plural for collections (`/api/users`, `/api/users/{user}`).

## Request validation
- MUST validate all write inputs in the controller (or Form Request) before mutating data. Follow existing `$request->validate([...])` style.
- MUST enforce uniqueness with `Rule::unique(...)->ignore(...)` on updates (see `UserController`).
- MUST return validation errors in Laravel's default structure (`message`, `errors` map) so the frontend `ApiError.errors` works.
- For sensitive auth endpoints, keep throttling middleware (existing: `throttle:5,1`).

## Response shape
- Keep responses JSON and consistent with existing clients:
  - Auth: `{ "user": { ... } }` (login/user) and `204 No Content` (logout).
  - User CRUD: `{ "user": { ... } }` for show/store/update, `{ "users": [...] }` for index, `204` for delete.
  - Message-only responses: `{ "message": "..." }`.
- SHOULD return only needed fields for user-facing lists/details (UserController uses `only([...])` / `select([...])`).
- Use appropriate status codes: `200` OK, `201` created, `204` no content, `401` unauthenticated, `403` forbidden, `422` validation/business rule failure.

## Error handling
- For business-rule failures that the UI must distinguish, return `422` with `message` and field `errors` (see last-super-admin/self-delete guards in `UserController`).
- Do NOT leak sensitive existence info (password reset uses a generic message).
- `backend/bootstrap/app.php` already forces JSON rendering for `api/*` / `expectsJson()` requests; keep this behavior.

## Frontend client rules
- MUST use `frontend/src/lib/api.ts::apiFetch()` for API calls. Do not duplicate fetch/CSRF/error parsing in pages/components.
- `apiFetch` throws `ApiError` with `status` and optional `errors`. UI SHOULD surface `getErrorMessage()` and, when helpful, field-level errors.
- Use `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:8001`) via `API_BASE`; do not hardcode new base URLs.
- Pass `skipCsrf: true` only for safe reads where no CSRF is needed (existing pattern: `GET /api/user`, `GET /api/users`).

## CORS / stateful domains
- When changing frontend origin/ports, update backend CORS/Sanctum stateful domain settings (`backend/config/cors.php`, `backend/.env*`, `SANCTUM_STATEFUL_DOMAINS`) and frontend `NEXT_PUBLIC_API_URL` accordingly.
- Docker default frontend origin is `http://localhost:3000` and backend is `http://localhost:8001` (`docker-compose.yml`).

## Checklist
- [ ] Route added to `backend/routes/api.php` with correct middleware.
- [ ] Server-side validation covers all inputs and update uniqueness.
- [ ] Response JSON shape matches existing client expectations (or client updated in same change).
- [ ] Authz/404/422 cases handled explicitly.
- [ ] Frontend uses `apiFetch` wrapper and handles errors.
