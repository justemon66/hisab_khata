# Hisab Khata — Agent Instructions

## Project Overview
- **Product:** Hisab Khata, a personal/business ledger dashboard for tracking income, expenses, balances, and dues.
- **Frontend:** Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4 in `frontend/`.
- **Backend:** Laravel 13 API (PHP 8.3+) in `backend/`, serving JSON under `/api/*`.
- **Auth:** Laravel Sanctum SPA cookie/session auth (web session guard, stateful API, CSRF-protected mutating requests).
- **Data:** PostgreSQL 16 + Redis 7 in local Docker stack; PHPUnit tests run on in-memory SQLite.
- **Local dev:** Docker Compose runs backend/postgres/redis; frontend runs directly on host (`cd frontend && npm run dev`) at http://localhost:3000. Backend API: http://localhost:8001.

## How this file is organized
- `AGENTS.md` (this file) is the **global** source of truth: it applies to almost every change.
- Detailed, area-specific rules live in `docs/agents/*.md`.
- Before editing a file, read this file and **every** relevant doc from the routing table below. The detail docs are binding instructions, not optional background.
- Subproject notes also exist (`backend/AGENTS.md`, `frontend/AGENTS.md`); follow them only when they do not conflict with this file and the docs below.

## Routing table — read before touching

| If the task touches... | Read first |
|---|---|
| Login/logout/session, password reset, roles, route guards, protected pages | [`docs/agents/auth-and-permissions.md`](docs/agents/auth-and-permissions.md) |
| API routes, controllers, JSON responses, request validation, frontend API client | [`docs/agents/api-conventions.md`](docs/agents/api-conventions.md) |
| Migrations, schema, Eloquent models, factories, seeders, queries | [`docs/agents/database.md`](docs/agents/database.md) |
| React pages/components, layout, styling, Tailwind, UX states, accessibility | [`docs/agents/frontend-ui.md`](docs/agents/frontend-ui.md) |
| Forms, client/server validation, error display | [`docs/agents/forms-validation.md`](docs/agents/forms-validation.md) |
| Tests, verification, bugfix proof | [`docs/agents/testing.md`](docs/agents/testing.md) |
| Secrets, authz, CSRF/CORS, input handling, data exposure, config safety | [`docs/agents/security.md`](docs/agents/security.md) |
| Docker/dev commands, env/config wiring, git/change hygiene | [`docs/agents/workflow.md`](docs/agents/workflow.md) |

## Non-negotiables
1. **Read the owning doc before editing.** Use the routing table; follow the relevant `docs/agents/*.md` rules. (See [`docs/agents/workflow.md`](docs/agents/workflow.md))
2. **Enforce auth and authorization server-side.** Never rely on frontend hiding alone; protect API routes with `auth:sanctum` / `super_admin` as required. (See [`docs/agents/auth-and-permissions.md`](docs/agents/auth-and-permissions.md), [`docs/agents/security.md`](docs/agents/security.md))
3. **Validate on the server; treat client validation as UX only.** Return Laravel-style validation errors and keep business invariants server-side. (See [`docs/agents/forms-validation.md`](docs/agents/forms-validation.md), [`docs/agents/api-conventions.md`](docs/agents/api-conventions.md))
4. **Use the project’s existing patterns.** API calls go through `frontend/src/lib/api.ts`; backend changes go through routes/controllers/validation/models/migrations; UI reuses existing components/classes. (See [`docs/agents/api-conventions.md`](docs/agents/api-conventions.md), [`docs/agents/frontend-ui.md`](docs/agents/frontend-ui.md))
5. **No secrets or sensitive leakage.** Do not commit `.env` secrets, do not expose passwords/tokens/internal fields, and do not weaken password-reset anti-enumeration. (See [`docs/agents/security.md`](docs/agents/security.md))
6. **Keep changes verifiable.** Add/update tests for backend behavior changes and run the relevant verification commands before claiming completion. (See [`docs/agents/testing.md`](docs/agents/testing.md))
7. **Schema changes require migrations + aligned code.** Update model/factory/seeder/validation/tests with the schema. (See [`docs/agents/database.md`](docs/agents/database.md))
8. **Keep the folder structure professional and industry-standard.** Follow the conventions in [`docs/agents/workflow.md`](docs/agents/workflow.md) for every new file/folder; do not create ad-hoc or deeply nested route structures.

## Rule precedence
When instructions conflict, follow this order (highest first):
1. **Direct user request for the current task** (unless it would require secrets exposure, destructive data loss without explicit confirmation, or clearly unsafe behavior).
2. **This `AGENTS.md` and the relevant `docs/agents/*.md`** project rules.
3. **Existing repo code/config patterns** (routes, controllers, components, styles, tests, Docker/env wiring).
4. **Tool/skill defaults or generic framework advice.** Skills are helpful workflows but MUST NOT override project rules.

Concrete rulings:
- If a skill suggests a generic auth pattern but this repo uses **Sanctum SPA cookie/session auth**, keep Sanctum SPA auth.
- If a frontend change is tempting to “just fetch” directly, use `frontend/src/lib/api.ts` so CSRF/cookies/error handling remain correct.
- If a UI shortcut skips backend authorization/validation, the shortcut is wrong; add backend enforcement.
- If a schema shortcut edits old migrations or skips tests, do not do it; add a migration and verify.

## Workflow rules
- Use Docker for local stack when practical: `docker compose up --build` (see [`docs/agents/workflow.md`](docs/agents/workflow.md)).
- Do not revert unrelated user changes. This worktree may contain in-progress changes.
- Do not create git commits unless the user explicitly asks.
- Do not commit secrets or local `.env` values.
- Keep changes focused; update the owning doc when a project rule changes.

## Communication rule
- Chat with the user in the language they used.
- Code identifiers follow existing project language (English).
- **User-facing UI text is Bangla (Bengali).** Keep all user-visible copy (labels, buttons, messages, titles, placeholders, empty/error/success states) in Bangla unless the user requests otherwise.
- When reporting completion, be specific: list files changed and actual verification commands/results.

## Core development principles
- Build secure, maintainable, production-ready changes.
- Prefer small, consistent, type-safe solutions over clever abstractions.
- Match existing naming/structure: Laravel controllers in `backend/app/Http/Controllers/Api`, pages/components in `frontend/src/app` and `frontend/src/components`, shared client logic in `frontend/src/lib`.
- Handle loading, empty, error, and success states for user-facing flows.
- Avoid dead code, duplicate logic, and speculative features.

## Module / feature completeness rule
A feature is **not done** until all applicable parts are complete:
- **Backend:** route + controller + server-side validation + authorization + model/migration/seed updates as needed.
- **Frontend:** UI/page/component + API client wiring + loading/error/empty/success states + responsive layout.
- **Security:** no secret leakage, no broken authz, no unsafe input handling.
- **Quality:** tests updated for backend behavior; lint/build/tests run as applicable.
- **Docs:** update `docs/agents/*` or this file when conventions/rules/commands change.

## Security rules
- Protect mutating and sensitive endpoints with proper middleware and throttling where appropriate.
- Keep Sanctum SPA CSRF/cookie/CORS configuration correct.
- Never expose password/remember_token or enumerate users via password reset.
- Preserve critical invariants: no self-delete for current admin; last super admin cannot be deleted or demoted. (Details: [`docs/agents/security.md`](docs/agents/security.md), [`docs/agents/auth-and-permissions.md`](docs/agents/auth-and-permissions.md))

## Code quality rules
- **Backend:** follow Laravel conventions; validate inputs; use Eloquent/factories; keep JSON shapes consistent; format PHP with Pint when touching backend PHP.
- **Frontend:** TypeScript strict; reuse `AuthGuard`/`DashboardShell`/shared CSS primitives; use `@/*` imports; keep components accessible and responsive.
- **Errors:** show safe, actionable messages; do not swallow failures silently.
- **Naming:** descriptive, consistent with existing code (`UserController`, `apiFetch`, `getErrorMessage`, etc.).

## New Feature Checklist
### Backend
- [ ] Route/middleware added correctly (`backend/routes/api.php`).
- [ ] Controller/action validates input and enforces authorization/business rules.
- [ ] Model/migration/factory/seeder updated if data shape changed.
- [ ] JSON response shape is consistent and minimal.

### Frontend
- [ ] Page/component wired through existing layout/auth patterns.
- [ ] API calls use `frontend/src/lib/api.ts`.
- [ ] Loading, error, empty, success states handled.
- [ ] Mobile/responsive and keyboard/focus/accessibility checked.

### Security & data
- [ ] No secret/sensitive field exposure.
- [ ] Authz/CSRF/validation/throttling considered.
- [ ] User-facing errors are safe.

### Tests & docs
- [ ] Backend tests added/updated for changed behavior.
- [ ] Relevant docs updated if rules/commands changed.

## Verification commands
Run the commands that match what you changed. Do **not** claim “done/passing/fixed” without running them and reporting the actual result.

| When | Command | Purpose |
|---|---|---|
| Backend PHP changed | `docker compose exec backend ./vendor/bin/pint --test` | Check Laravel/PHP formatting (Pint) |
| Backend behavior changed | `docker compose exec backend php artisan test` | Run backend test suite |
| Targeted backend debug/regression | `docker compose exec backend php artisan test --filter=UserManagementTest` | Run a focused PHPUnit test (example) |
| Frontend code changed | `cd frontend && npm run lint` | Run ESLint (Next.js config) |
| Frontend code changed / before completion | `cd frontend && npm run build` | Typecheck + production build |
| DB schema changed | `docker compose exec backend php artisan migrate` | Apply migrations locally |

Notes:
- Prefer Docker for backend commands in this repo. If Docker/services are unavailable, say so and report the exact blocker.
- There is no frontend automated test script configured; use lint + build + manual flow verification.

## Final rule
Before finishing, confirm the change is secure, validated server-side, authorized, responsive, consistent with existing patterns, and verified by real command output. If something could not be verified, say exactly what was not run and why.
