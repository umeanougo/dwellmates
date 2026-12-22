# Security

Run on a private development machine with fictional information only. Persona selection deliberately lets anyone using the preview impersonate seeded accounts, including the developer. Never tunnel this server. Use a unique test password. SQLite and uploads are local, unencrypted and shared by all preview users. Demo accounts can see messages addressed to them.

Profiles and uploads are self-reported. There is no verified identity, age proof, contact verification, recovery service or hosted abuse team. Do not submit personal data. Share vulnerability details privately with the repository owner. Public issues must omit exploit details and sensitive data.

## Local deletion

There is no per-account erasure tool yet. For a complete reset, obtain all local users’ consent, stop every Dwellmates process, remove the project’s .local directory including journal files and backups, clear browser site data and restart. This permanently removes every local account, upload and transaction. Never use that procedure against shared production data. A real pilot needs targeted deletion and retention policies.

The developer route and API check the local principal independently. Persona switching makes this a demonstration of authorization, not real staff access control. Text reports stay in the local database with no external delivery. Blocking closes the connection immediately on the server. Previously delivered messages can remain onscreen until the next refresh. Never send private content to demo personas.
