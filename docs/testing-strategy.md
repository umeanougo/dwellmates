# Verification

Run the checks in README on a clean install. Vitest checks MATCH-001 through 010, LOCATION-001 and 002, fixture validity and version formatting. Integration tests use the actual Node SQLite driver in memory, application commands, local password derivation and session storage. They cover AUTH, PROFILE, PROPERTY, EVENT-001 and PRIVACY-001. No Supabase provider has been tested.

Playwright starts a separate Next dev process on 127.0.0.1:3187 with its own build directory and timestamped SQLite file. Local runs use installed Chrome. CI installs Playwright Chromium. UI-001 exercises desktop and mobile widths, saved items, profile explanations, registration, budget changes and listing transitions. Traces from failed tests stay local and may contain synthetic input.

The production build must compile with demonstration access disabled. Its success does not validate a live backend. Do not count CI as passed until the hosted job actually finishes.
