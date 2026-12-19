# Workflow & Local Dev

Read this when setting up, running, or changing dev/build/test workflows.

## Repo layout
- `backend/` — Laravel 13 API (PHP 8.3+)
- `frontend/` — Next.js 16 App Router (React 19, TypeScript)
- `docker-compose.yml` — local stack: Postgres 16, Redis 7, backend (artisan serve), frontend (next dev)
- `DESIGN.md` — visual design reference

## Local development (Docker, preferred)
```bash
docker compose up --build
```
- Frontend: http://localhost:3000
- Backend API: http://localhost:8001 (container serves port 8000)
- Postgres: localhost:5432 (db `hisab_khata`, user `app`, password `secret` by default)
- Redis: localhost:6380

Backend container env overrides DB/Redis hosts for Docker networking. Frontend uses `NEXT_PUBLIC_API_URL=http://localhost:8001`.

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
