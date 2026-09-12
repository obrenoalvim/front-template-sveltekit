# TODO Improvements

### Missing i18n key for theme toggle aria-label
- **Category:** UI-UX
- **What:** `theme-toggle.svelte` hardcodes `aria-label="Toggle theme"` in English only, unlike every other user-facing string in the app which goes through Paraglide (`messages/en.json` / `pt.json`).
- **Where:** `src/lib/components/theme-toggle.svelte:6`
- **Why:** Portuguese users get an English-only accessible label; inconsistent with the rest of the app's i18n coverage.
- **Risk:** Low, but needs a new message key added in both locales (and a real PT translation), which should go through the project's normal text-writing process rather than being guessed.
- **Effort:** Low

### `deleteAccount` action has no error handling
- **Category:** Bug
- **What:** Every other form action in `account/+page.server.ts` (and elsewhere) wraps its `apiFetch` call in try/catch and returns a `message()` with a translated error via `genericApiErrorMessage`. `deleteAccount` does not: a failed delete (e.g. backend down, stale session) throws an unhandled `ApiError` that surfaces as a generic 500 error page instead of a toast on the account page.
- **Where:** `src/routes/account/+page.server.ts` (`deleteAccount` action, ~line 45)
- **Why:** Inconsistent with the established error-handling pattern in the same file; worse UX on failure.
- **Risk:** Medium — the delete confirmation `<form>` in `account/+page.svelte` is a plain form (no `superForm`/`use:enhance` binding), so simply mirroring the try/catch + `message()` pattern from `changePassword` wouldn't actually render anywhere (there's no client-side form listening for that action's result). Fixing this properly requires wiring the delete form to `use:enhance`/`superForm` or handling the error a different way (e.g. redirect with a query flag) — a small design decision, not a pure mechanical fix.
- **Effort:** Low-Medium
