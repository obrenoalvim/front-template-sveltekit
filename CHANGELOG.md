# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Changed

- Upgraded to SvelteKit 3, adapter-node 6 and Superforms 3. Imports use `#lib` instead of `$lib`, and environment variables are declared in `src/env.ts`.

### Fixed

- A failed account deletion shows an error on the account page instead of a generic error page, and keeps the session.
- The theme toggle label is translated.

### Security

- The login `redirectTo` parameter only accepts addresses inside the app. Values such as `//other.site` used to pass.
