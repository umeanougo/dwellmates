# Project handoff

## v1.0 local preview • 2026-12-22

[Issue 1](https://github.com/umeanougo/dwellmates/issues/1) covers the development demo. Commits 6f17852, 72d8e84, 7b3169a, 593ca65 and d223a8e introduce the foundation, domain model, SQLite service, responsive feed and housing forms. This gives adults one account across multiple goals and a way to test reciprocal recommendations before connecting a hosted service.

Local checks passed on Node 26.8.2 with npm 11.19.1. TypeScript, ESLint, 20 Vitest tests, three Chrome journeys and the production build passed. Follow [the demo guide](demo-guide.md) to reproduce. The first sandboxed build stalled. The unrestricted local build completed.

The next increment is mutual connections, messaging, blocking, reporting and event processing. Matches and Messages are reserved navigation destinations in this version. Hosted identity, RLS, production object storage, worker scheduling and a privacy review remain open. No deployment.
