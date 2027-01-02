# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Changed

- Upgraded to SvelteKit 3, adapter-node 6 and Superforms 3. Imports use `#lib` instead of `$lib`, and environment variables are declared in `src/env.ts`.

### Fixed

- A failed account deletion shows an error on the account page instead of a generic error page, and keeps the session.
- The theme toggle label is translated.
- The notes page shows an error when the list fails to load, instead of saying there are no notes.
- The button that edits a note says "Edit note" instead of "Save".
- A temporary API failure (500, 503, 429) while renewing the session no longer signs the user out. Only a rejected refresh token (401 or 403) clears the cookies.
- Requests that renew the same expired session at once share one renewal, so the second request no longer signs the user out.
- The table stays on a valid page and keeps showing rows when the last row of the current page is removed.
- The table's sortable column header announces its sort order to screen readers through `aria-sort`.
- The notes table sorts the Updated column by the real date, not by the formatted text, so 9 December comes before 10 December.
- The table sorts text with locale rules, so `abacaxi` comes before `Zebra` and `água` before `zebra`.
- The delete note dialog closes after the note is deleted and stays open when the delete fails.
- Unknown addresses show a translated "Page not found" page with a link to home, instead of the default English page. Other errors show the status code and a generic message.
- The site header wraps on narrow screens instead of making the page scroll sideways.
- The notes page has a "Try again" button next to the load error.
- Every page has one first level heading with its title, so screen reader users can jump to it.

### Security

- Logging out revokes the refresh token on the API. It used to clear only the cookies, so a copied token kept working.
- The login `redirectTo` parameter only accepts addresses inside the app. Values such as `//other.site` used to pass.
