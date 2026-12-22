# Local data model

SQLite creates its schema on the first request. The workspace singleton holds fictional and newly created people, listings and per-user saved IDs. Profiles use the account ID. Locations are stable slugs in a static parent-child hierarchy. A listing belongs to one owner. Only Published participates in discovery. Draft, Paused, Rented and Archived retain all fields.

Accounts have a unique normalized email, salt and scrypt hash. Sessions contain token digests, principal IDs and expiries. Demo principals have no credential row. Photos contain a randomized route, owner ID and re-encoded bytes. Limits holds local operation counters. Outbox contains event envelopes and processing metadata.

The profile returned to its owner includes private settings. Other users receive only card fields. Anonymous visitors receive no user-created personal profiles. Listing summaries omit owner and description for visitors. There is no address field. Text pattern checks are a guardrail, not reliable personal-data detection. Photos and prose require manual review before a real pilot.

The community increment extends workspace with links, messages, block pairs and reports. On opening a v1.0 workspace the service seeds social records once. Existing accounts and listings are preserved. An accepted link identifies a unique thread. A read flag is sufficient for two-party messaging. Removal preserves records but closes access. Activity rows contain one event ID, channel and time per successful projection.

Only original fictional portraits and biographies are used in guest discovery. Edited listing titles receive a generic public label. Free-text descriptions, accessibility notes and uploaded images require an eligible session or ownership. A connection can also display its participant’s portrait. Profile choices never expose another person’s dealbreaker list.
