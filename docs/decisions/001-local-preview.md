# ADR 001 • Local preview

Accepted for developer demonstrations only.

No project-specific Supabase URL or credentials were provided. A management token for other projects gives no authority to reuse them. The Next.js server therefore uses the Node SQLite driver behind the application service. A single writer serializes changes to a small JSON aggregate. The event outbox and credentials live in separate tables in the same SQLite database. This makes rollback simple and keeps the demo portable. Reads and writes scale with the whole dataset, and synchronous work blocks the Node event loop.

No production fallback is allowed. A hosted version needs normalized PostgreSQL tables, RLS, Supabase Auth, private storage policies, a durable worker, integration tests with different real sessions and explicit launch approval. Deployment must never expose persona selection.
