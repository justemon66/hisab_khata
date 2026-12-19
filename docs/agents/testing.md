# Testing

Read this when adding/changing behavior, fixing bugs, or before claiming work is complete.

## Current test setup
- Backend: PHPUnit (Laravel) configured in `backend/phpunit.xml`.
  - Tests live in `backend/tests/Feature` and `backend/tests/Unit`.
  - Existing meaningful coverage: `backend/tests/Feature/UserManagementTest.php`.
  - PHPUnit uses in-memory sqlite (`DB_CONNECTION=sqlite`, `DB_DATABASE=:memory:`), array cache/session, sync queue.
- Frontend: **no automated test runner is configured** (no jest/vitest/playwright script). Use lint/build/typecheck and manual UI verification.

## Backend testing rules
- MUST add/update feature tests for API behavior changes (auth, permissions, validation, CRUD, invariants).
- Prefer feature tests for HTTP endpoints (`$this->getJson/postJson/putJson/deleteJson/actingAs`).
- Use model factories (`User::factory()`) and `RefreshDatabase` for DB-backed tests.
- Test both happy path and key failure paths (401/403/422, last-super-admin protections, duplicate validation as relevant).
- Keep tests deterministic; do not depend on external services.

## Commands
Run from repo root with Docker (preferred for this environment):

```bash
docker compose exec backend php artisan test
```

Or targeted:

```bash
docker compose exec backend php artisan test --filter=UserManagementTest
```

If running locally inside `backend/` with deps installed:

```bash
cd backend && php artisan test
```

## Frontend verification (no test runner)
- MUST run lint and production build for frontend changes.
- For UI changes, manually verify the affected flow in browser when possible (login, logout, dashboard, user CRUD).

```bash
cd frontend && npm run lint
cd frontend && npm run build
```

## Checklist
- [ ] Backend behavior changes covered by/updated in PHPUnit tests.
- [ ] Auth/permission/validation failure cases considered.
- [ ] `php artisan test` passes (or targeted test + reason reported).
- [ ] Frontend lint/build pass for frontend changes.
