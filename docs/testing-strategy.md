# Verification

Run the checks in README on a clean install. Vitest checks MATCH-001 through 010, LOCATION-001 and 002, fixture validity and version formatting. Integration tests use the actual Node SQLite driver in memory, application commands, local password derivation and session storage. They cover AUTH, PROFILE, PROPERTY, EVENT-001 and PRIVACY-001. No Supabase provider has been tested.

Playwright starts a separate Next dev process on 127.0.0.1:3187 with its own build directory and timestamped SQLite file. Local runs use installed Chrome. CI uses the runner’s Chrome when installed, otherwise it installs Playwright Chromium and selects it with DWELL_CHROMIUM=1. UI-001 exercises desktop and mobile widths, saved items, profile explanations, registration, budget changes and listing transitions. Traces from failed tests stay local and may contain synthetic input.

The production build must compile with demonstration access disabled. Its success does not validate a live backend. Do not count CI as passed until the hosted job actually finishes.

The community tests add CONNECTION-001/002, MESSAGE-001 through 004, EVENT-002/003 and ADMIN-001. A fault-injected handler exercises rollback against real SQLite. Browser tests use three independent sessions for mutual acceptance, cross-session delivery, access denial and blocking. They check the restricted page and API directly, photo validation and privacy, invalid origins and protected writes. Screenshot files in test-results use only isolated synthetic fixtures.

After building, npm run test:production briefly starts the production server on loopback port 3190 with the demo flag set, verifies the locked shell and denials, then stops it. CI performs the same test.
