# Forms & Validation

Read this when building or changing forms, request payloads, or validation rules.

## Principle
- Client-side validation is for speed/UX. Server-side validation is mandatory for correctness and security.
- Backend is the source of truth; frontend must handle backend validation failures gracefully.

## Backend validation (Laravel)
- MUST validate in controllers (or Form Requests) before writes. Current pattern: `$request->validate([...])` in `AuthController` / `UserController`.
- MUST use `Rule::unique(...)->ignore($model->id)` on updates.
- MUST enforce business invariants server-side (examples already implemented):
  - cannot delete own account;
  - cannot delete/demote the last `super_admin`;
  - password reset does not enumerate users.
- Return validation/business-rule errors as `422` with Laravel's standard `{ message, errors: { field: [..] } }` shape.
- Normalize/clean inputs where appropriate (`trim` on frontend before submit; `username`/`phone` nullable).

## Frontend form rules
- MUST use controlled inputs or clearly managed form state; disable fields/buttons while submitting.
- MUST prevent duplicate submits (loading state / disabled submit button).
- MUST show actionable error feedback near the form (`field-error`, `role="alert"`). Show success feedback when useful (`field-success`).
- Use HTML constraints that match backend rules where practical:
  - `email` inputs for emails
  - `required` for required fields
  - `minLength={8}` for passwords (matches backend minimum in user management/reset)
- For create vs edit flows, handle password correctly: required on create, optional on edit (current `UserManagement` pattern).

## API/client error handling
- Use `frontend/src/lib/api.ts` `getErrorMessage()` for top-level messages.
- When adding field-level rendering, read `ApiError.errors` ( keyed by field name from Laravel).
- Do not assume success on non-2xx responses; `apiFetch` throws.

## Checklist
- [ ] Backend validation covers every writable field.
- [ ] Update uniqueness rules ignore current record.
- [ ] Frontend has loading/disabled state and displays server errors.
- [ ] Create/edit differences (especially password) handled.
- [ ] Business-rule failures return 422 with clear field/message.
