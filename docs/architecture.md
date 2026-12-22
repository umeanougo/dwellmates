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

## Community

The server composes connections, messaging and moderation through the social application service. Request creation rechecks the card and its eligibility against the current state. The server exposes only conversation projections authorized for the current user. The notification module stores non-content activity receipts for administration. See [ADR 002](decisions/002-connections.md).

```mermaid
sequenceDiagram
 participant A as Requester
 participant S as Application service
 participant B as Recipient
 participant D as SQLite
 A->>S: Request on eligible card
 S->>D: Commit pending link and outbox event
 B->>S: Accept incoming request
 S->>D: Commit accepted state and event
 A->>S: Send text
 S->>D: Verify participants, acceptance and blocks
 S->>D: Commit message and content-free event
 B->>S: Read authenticated inbox
 S-->>B: Accepted thread only
```

The developer page uses the experimental Next.js authInterrupts option for HTTP 403. Its API checks the local session independently. The developer role comes only from a reserved fictional principal. Module badges indicate configuration. The connectivity query and event records are real local measurements.
