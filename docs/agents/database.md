# Database & Eloquent

Read this when changing schema, migrations, seeders, factories, Eloquent models, or queries.

## Scope / owning areas
- Migrations: `backend/database/migrations/*`
- Seeders/factories: `backend/database/seeders/*`, `backend/database/factories/*`
- Models: `backend/app/Models/*`
- DB config: `backend/config/database.php`, env files (`backend/.env.example`)

## Actual project setup
- Local dev stack uses **PostgreSQL** via Docker (`docker-compose.yml`: service `postgres`, DB `hisab_khata`, user `app`).
- Backend container env sets `DB_CONNECTION=pgsql` and points to `postgres`.
- `backend/.env.example` defaults to sqlite for standalone Laravel bootstrap; do not assume sqlite-specific behavior in app code.
- Tests run with in-memory sqlite (see `backend/phpunit.xml`: `DB_CONNECTION=sqlite`, `DB_DATABASE=:memory:`).

## Migration rules
- MUST use migrations for schema changes; never edit existing migration history that may already be applied except to fix a fresh local-dev issue before sharing (prefer a new migration).
- MUST make migrations reversible (`down()` implemented) when feasible.
- MUST add indexes/unique constraints for lookup fields (users already have unique `email/username/phone`, indexed `role`).
- Use nullable + explicit defaults deliberately; keep data model consistent with validation rules.
- For non-trivial data backfills, use a safe, idempotent migration/command and document it.

## Eloquent/model rules
- MUST keep `$fillable`/attribute rules aligned with migrations and validation (User uses `#[Fillable([...])]`).
- MUST hash passwords (User casts `password => hashed`; still be explicit when setting raw passwords outside normal fill/cast flows).
- MUST hide sensitive fields (`password`, `remember_token` are hidden on User).
- Prefer query scopes / explicit selects for list endpoints to avoid overexposing columns (UserController selects specific fields).

## Seeders
- `DatabaseSeeder` calls `OwnerSeeder`.
- `OwnerSeeder` is restricted to `local`/`testing` and creates `owner@hisabkhata.local` (super_admin). Keep it safe/idempotent (`updateOrCreate`).
- MUST NOT add production-default credentials or unsafe seed behavior.

## Local DB commands (docker)
- Run migrations: `docker compose exec backend php artisan migrate`
- Rollback last batch (careful): `docker compose exec backend php artisan migrate:rollback`
- Seed: `docker compose exec backend php artisan db:seed`
- Fresh reset (DESTROYS local data): `docker compose exec backend php artisan migrate:fresh --seed` (only with explicit user intent)

## Checklist
- [ ] Migration added/updated with `down()` and correct constraints/indexes.
- [ ] Model fillable/casts/hidden updated to match schema.
- [ ] Factory/seeder updated if needed for tests/local dev.
- [ ] Queries select only needed columns for API responses.
- [ ] Tests still pass on sqlite in-memory config.
