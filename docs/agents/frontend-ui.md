# Frontend UI (Next.js + Tailwind v4)

Read this when changing pages, components, styling, layout, or user-facing frontend behavior.

## Scope / owning areas
- App routes/pages: `frontend/src/app/*`
- Shared components: `frontend/src/components/*`
- Global styles: `frontend/src/app/globals.css`
- API/auth client helpers: `frontend/src/lib/*` (see also `docs/agents/api-conventions.md`)

## Stack / actual setup
- Next.js App Router (`frontend/src/app`), React 19, TypeScript strict mode (`frontend/tsconfig.json`).
- Tailwind CSS v4 is present (`@import "tailwindcss"` in `globals.css`, `@tailwindcss/turbopack` in devDeps).
- No shadcn/ui component library is installed; UI uses local components + Tailwind utilities + small shared CSS classes.
- `next.config.ts` enables `cacheComponents` and `partialPrefetching` (experimental-ish). Be mindful of server/client boundaries.

## Design / styling rules
- Follow the existing Hisab Khata dark ledger visual language defined in `frontend/src/app/globals.css` (CSS vars like `--bg`, `--surface`, `--primary`, `--danger`, radii) and `DESIGN.md` reference.
- Reuse existing primitives/classes before inventing new ones: `app-shell`, `card-surface`, `input-field`, `btn-primary`, `btn-secondary`, `label`, `field-error`, `field-success`, `muted-link`.
- Keep styling consistent: dark surfaces, green primary action, blue secondary accent, rounded corners (8-16px), Inter font.
- Prefer Tailwind utilities for layout/spacing; add shared semantic classes in `globals.css` only when a pattern is reused.
- MUST keep UI responsive (mobile-first). Dashboard uses sidebar + main content that collapses on small screens; test narrow widths.

## Component / code rules
- Default to Server Components only when no client state/effects/browser APIs are needed. Use `"use client"` for interactive components (current auth/dashboard/user management are client components).
- Keep components focused; shared UI goes in `frontend/src/components/`.
- Use `@/*` path alias (configured in `tsconfig.json`).
- Use `next/link` for internal navigation and `useRouter` for client redirects.
- Show loading, empty, error, and success states for async flows (see `AuthGuard`, `UserManagement`, auth pages).
- Disable submit/actions while requests are in-flight; prevent duplicate submits.
- Keep the global route-change loading bar working (`frontend/src/components/RouteProgress.tsx`, mounted in `app/layout.tsx`). Internal navigations should show the top progress indicator.
- Set page titles with a `metadata` export in a Server Component `page.tsx` (client pages must live in a separate component file). Use full title strings in each page; dashboard shows only `হিসাব খাতা`, other pages use `পৃষ্ঠা নাম | হিসাব খাতা` (Bangla). Do not define a root `title` template — it flashes during client navigation. Keep `PageTitleSync` mounted in the root layout so the tab title is corrected before paint on route changes.
- Use the shared `ConfirmDialog` component (`frontend/src/components/ConfirmDialog.tsx`) for destructive/important confirmations. Do not use native `window.confirm` for user-facing flows; keep copy clear and professional.

## Forms & validation
- Use semantic labels (`<label htmlFor>`), appropriate `type`, `autoComplete`, `required`, `minLength` where relevant.
- Client-side validation is for UX; backend remains source of truth (see `docs/agents/forms-validation.md`).
- Surface server errors via `getErrorMessage()`; keep messages user-friendly.

## Accessibility / UX
- MUST provide accessible names for icon-only buttons (e.g., password toggle uses `aria-label`/`aria-pressed`).
- Preserve keyboard focus visibility (`focus-visible` styles) and do not remove outlines without replacement.
- Use `role="alert"` / `role="status"` for error/success feedback where appropriate.
- Text must remain readable on dark surfaces (maintain contrast).

## Checklist
- [ ] Reused existing UI primitives/patterns where possible.
- [ ] Loading/error/empty/success states handled.
- [ ] Mobile layout checked (no overflow/hard-to-tap controls).
- [ ] Accessible labels/focus states preserved.
- [ ] No secrets or hardcoded API base URLs added.
