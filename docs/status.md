# Project handoff

## v1.1 community preview • 2026-12-22

[Issue 3](https://github.com/umeanougo/dwellmates/issues/3) extends the local demo. [PR 4](https://github.com/umeanougo/dwellmates/pull/4) and [GitHub Releases](https://github.com/umeanougo/dwellmates/releases) are authoritative for the latest hosted checks, merge and tag status. [The initial CI run](https://github.com/umeanougo/dwellmates/actions/runs/51074206717) passed. A subsequent Chrome check identified and corrected 320px sort control overflow. All 36 guest images loaded across ten viewport widths. This increment groups some planned v1.2–v1.4 work without claiming separate completed releases.

- 89cb97a adds connections, messaging and moderation. A request never grants conversation access by itself. Use two browser sessions and follow the [interview guide](demo-guide.md).
- 80aef8b adds a restricted page, event processing, redacted failures and idempotent activity records. Try Dev and filter for MessageSent. The module diagram is configuration and actual local counts.
- 5ed07f7 restricts public projections and adds a production lockout test. Read [the security boundary](../SECURITY.md) before any demonstration.

Type checking, ESLint, all 33 Vitest checks, six browser journeys, a production build and the production denial smoke test passed locally. The first dashboard run exposed non-serializable SQLite rows. Mapping them to plain objects fixed rendering. Ordinary users receive 403 on the page and API.

The application is a local demo. The next engineering increment should replace the database and authentication boundary in an explicitly authorized isolated Supabase environment, verify RLS with separate real credentials and design individual data deletion and abuse triage. No sample account is a secure identity. Do not use a real community until those gaps, operational readiness and privacy review are resolved.

## v1.0 local preview • 2026-12-22

[Issue 1](https://github.com/umeanougo/dwellmates/issues/1) covers the development demo. Commits 6f17852, 72d8e84, 7b3169a, 593ca65 and d223a8e introduce the foundation, domain model, SQLite service, responsive feed and housing forms. This gives adults one account across multiple goals and a way to test reciprocal recommendations before connecting a hosted service.

Local checks passed on Node 26.8.2 with npm 11.19.1. TypeScript, ESLint, 20 Vitest tests, three Chrome journeys and the production build passed. Follow [the demo guide](demo-guide.md) to reproduce. The first sandboxed build stalled. The unrestricted local build completed.

[PR 2](https://github.com/umeanougo/dwellmates/pull/2) merged as aecc009 after [hosted checks](https://github.com/umeanougo/dwellmates/actions/runs/51072392550) passed. The [v1.0 tag](https://github.com/umeanougo/dwellmates/releases/tag/v1.0) identifies the discovery demo before messaging. Hosted identity, RLS, production object storage, worker scheduling and a privacy review remain open. No deployment.
