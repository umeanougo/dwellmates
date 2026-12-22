# ADR 002 • Explicit acceptance

Keep at most one pending or accepted connection per unordered user pair, including introductions originating on different property cards. The SQLite writer serializes request creation. A reciprocal request returns a conflict and the second sender can explicitly accept the existing incoming request. The sender cannot self-approve. Cancelled, declined and removed connections are closed. A future agreement creates a new ID with a separate history.

The server checks actual participants, state and blocks before projecting or appending messages. A block removes the active connection, hides both parties from personalized discovery and prevents further communication. Clients poll every four seconds when visible and outside dialogs. The next read removes stale UI. Access denial starts at commit.

Reports persist locally without external escalation. User-visible read state and the event activity projection are independent. Full history is returned only to participants of accepted conversations. This simple local design needs pagination, targeted invalidation, staff moderation and independent identity control before a real pilot.
