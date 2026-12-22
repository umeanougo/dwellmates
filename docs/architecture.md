# Architecture

One Next.js App Router process serves a React client and same-origin Node route handlers. The client uses Tailwind, custom controls and the Radix dialog primitive. No generic component registry is required.

```mermaid
flowchart LR
  Browser --> Routes
  Routes --> Session
  Routes --> Service
  Service --> Profiles
  Service --> Properties
  Service --> Matching
  Matching --> Locations
  Service --> SQLite
  Service --> Outbox
  Outbox --> SQLite
```

- src/app holds the shell and HTTP boundaries. src/shared contains controls, projections, text validation and formatters.
- src/modules owns profile and property schemas, preferences, geography, matching, authentication and the future billing interface.
- src/infrastructure/database/service.ts coordinates domain operations inside an immediate transaction. No module writes another module’s tables. Read projections recompute eligibility before returning results.
- Photo routes enforce session ownership, restrict content and encode static WebP images without input metadata. Authorization is independent of event delivery.
- The deployment tradeoff is recorded in [ADR 001](decisions/001-local-preview.md).
