# Workflow & Local Dev

Read this when setting up, running, or changing dev/build/test workflows.

## Repo layout
- `backend/` — Laravel 13 API (PHP 8.3+)
- `frontend/` — Next.js 16 App Router (React 19, TypeScript)
- `docker-compose.yml` — local stack: Postgres 16, Redis 7, backend (artisan serve). Frontend Docker service is optional (`docker-frontend` profile); default dev runs frontend on host.
- `DESIGN.md` — visual design reference

## Project structure rules (binding)
Keep the repository organized for a Laravel + Next.js production app. These rules apply to every new file/folder.

### Repo root
- Only top-level app folders/config that belong there: `backend/`, `frontend/`, `docker-compose.yml`, `DESIGN.md`, `docs/`, `.env.example`, `.gitignore`.
- No stray scripts, generated files, or random folders at the root. Keep secrets only in ignored `.env` files.

### Backend (`backend/`)
- Follow Laravel's standard layout: `app/Http/Controllers/Api`, `app/Http/Middleware`, `app/Http/Requests`, `app/Models`, `app/Services` (when needed), `database/migrations`, `database/factories`, `database/seeders`, `routes/api.php`, `tests/Feature`, `tests/Unit`.
- One controller per resource/domain (e.g. `UserController`, `AuthController`). Put multi-step business logic in `app/Services` instead of fat controllers.
- Use Form Request classes (`app/Http/Requests`) for validation when rules grow beyond a couple of fields.
- Tests mirror the app domain: `tests/Feature/Auth/`, `tests/Feature/UserManagementTest.php`, etc.

### Frontend (`frontend/src/`)
- `app/` contains **only** App Router route files: `layout.tsx`, `page.tsx`, `loading.tsx`, `error.tsx`, `globals.css`, and route-private folders prefixed with `_` when truly needed.
- Routes are flat and RESTful: `/users`, not `/dashboard/users`. Use lowercase/kebab-case URL segments.
- `page.tsx` stays thin: a Server Component that exports `metadata` and renders a component from `components/`.
- Client-only UI lives in `components/`. Group by feature as the app grows: `components/auth/`, `components/users/`, `components/dashboard/`, `components/shared/`. Shared cross-app primitives (`AuthGuard`, `DashboardShell`, `ConfirmDialog`, `RouteProgress`, `PageTitleSync`) stay at the top of `components/` until a feature folder clearly owns them.
- Shared client logic lives in `lib/` (`api.ts`, `auth.ts`, `users.ts`). One domain per file; no generic `utils.ts` dumping ground.
- No ad-hoc folders (`helpers/`, `misc/`, `temp/`). No duplicate component files for the same concern. Delete dead files when a route/component moves.

### When adding a feature
- Decide its URL first, then create the matching `app/<route>/page.tsx`.
- Put reusable UI in the right `components/` group; put API calls in `lib/<domain>.ts` through `apiFetch`.
- Update `PageTitleSync` and navigation when routes change.
- Run lint/build/tests, then confirm no stale folders/files remain.

## Local development (default / permanent)
Backend, Postgres, and Redis run in Docker. Frontend runs directly on host (faster HMR, no Docker volume/polling overhead).

```bash
docker compose up -d --build
cd frontend
npm install
npm run dev
```
- Frontend (host): http://localhost:3000
- Backend API (Docker): http://localhost:8001 (container serves port 8000)
- Postgres: localhost:5432 (db `hisab_khata`, user `app`, password `secret` by default)
- Redis: localhost:6380

Backend container env overrides DB/Redis hosts for Docker networking. Frontend uses `NEXT_PUBLIC_API_URL=http://localhost:8001` (default in `frontend/src/lib/api.ts`).

> Docker frontend service exists only as optional profile `docker-frontend` and is not the default workflow. Use it only if you explicitly need it: `docker compose --profile docker-frontend up -d frontend`.

## Common commands
Run from repo root unless noted.

### Backend (Docker)
```bash
docker compose exec backend php artisan migrate
docker compose exec backend php artisan db:seed
docker compose exec backend php artisan test
docker compose exec backend php artisan test --filter=UserManagementTest
docker compose exec backend ./vendor/bin/pint --test
docker compose exec backend ./vendor/bin/pint
```

### Frontend
```bash
cd frontend && npm run dev
cd frontend && npm run lint
cd frontend && npm run build
```

### Local (without Docker)
Backend requires PHP/composer and configured DB; frontend requires Node/npm deps. Prefer Docker unless the user asks otherwise.

## Git / change hygiene
- This is a git repo. Do not revert unrelated user changes.
- Keep commits focused. Follow existing history style (short imperative/Conventional Commit style like `feat: ...` is acceptable).
- Do not commit secrets (`.env`, credentials). `.env` files are local.
- Do not create commits unless the user asks.

## When changing environment/config
- If API origin/ports change, keep in sync: `docker-compose.yml`, frontend `NEXT_PUBLIC_API_URL`, backend `APP_URL`/`FRONTEND_URL`/`SANCTUM_STATEFUL_DOMAINS`/CORS config.
- If DB/schema changes, include migration and update model/factory/seeder/tests as needed.

## Checklist
- [ ] Used correct command context (Docker vs local).
- [ ] No secrets committed.
- [ ] Config changes kept in sync across frontend/backend/docker.
