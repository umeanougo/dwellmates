# Local data model

SQLite creates its schema on the first request. The workspace singleton holds fictional and newly created people, listings and per-user saved IDs. Profiles use the account ID. Locations are stable slugs in a static parent-child hierarchy. A listing belongs to one owner. Only Published participates in discovery. Draft, Paused, Rented and Archived retain all fields.

Accounts have a unique normalized email, salt and scrypt hash. Sessions contain token digests, principal IDs and expiries. Demo principals have no credential row. Photos contain a randomized route, owner ID and re-encoded bytes. Limits holds local operation counters. Outbox contains event envelopes and processing metadata.

The profile returned to its owner includes private settings. Other users receive only card fields. Anonymous visitors receive no user-created personal profiles. Listing summaries omit owner and description for visitors. There is no address field. Text pattern checks are a guardrail, not reliable personal-data detection. Photos and prose require manual review before a real pilot.
