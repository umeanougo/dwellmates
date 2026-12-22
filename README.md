# Dwellmates

**Find your place. Find your people.** A fictional, adult-only roommate and rental discovery demo for the Greater Toronto Area.

![Discovery on desktop](docs/screens/desktop.webp)

## Run locally

Use Node 24.13+ with npm and Google Chrome on the development machine.

```sh
npm ci
printf 'DWELLMATES_DEMO=1\n' > .env.local
npm run dev
```

Open [127.0.0.1:3000](http://127.0.0.1:3000). The flag is the only local setting. .env.example deliberately leaves it blank. A private SQLite file and fictional records are created under .local on first access. Use fictional inputs and unique throwaway passwords. Local sign-up uses scrypt and an HTTP-only session. The four demo personas bypass password login and are freely switchable. Never expose this server or reuse the accounts for real data.

## Walkthrough

Browse the mixed feed, filter by neighbourhood, open a card and try Alex for personalized results. Change goals and requirements under Profile. Register a local adult account for guided onboarding. Choose Jordan to draft, publish, pause or archive properties. See the [five-minute demo](docs/demo-guide.md).

## Development

Next.js App Router, strict TypeScript, React, Tailwind, Lucide, Radix Dialog, Zod, Sharp and Node SQLite form a [modular monolith](docs/architecture.md). The [matching engine](docs/matching-engine.md) is deterministic. The original generated Toronto illustration and fictional imagery are stored locally. The sample prices are illustrative.

| Command           | Purpose                                        |
| ----------------- | ---------------------------------------------- |
| npm run dev       | Local demo server                              |
| npm run typecheck | Generate route types and run strict TypeScript |
| npm run lint      | ESLint                                         |
| npm test          | Vitest unit and SQLite integration suites      |
| npm run e2e       | Playwright on an isolated server and database  |
| npm run build     | Compile with demonstration access disabled     |
| npm start         | Serve disabled production shell after build    |
| npm run format    | Format code and documentation                  |

Check [project status](docs/status.md), [testing](docs/testing-strategy.md), [release process](docs/release-process.md), [changelog](CHANGELOG.md) and [security](SECURITY.md). The application version comes from package.json. No Supabase project, RLS, email verification or cloud storage is configured. No real users or production traffic should use this preview. See [deployment requirements](docs/deployment.md).

## Connections and operations

Alex can open Maya’s profile and request a connection. In a separate session, Maya can accept under Matches. Both can then use Messages. The inbox refreshes every four seconds when visible. Blocking immediately revokes server access. Reports stay in the local database. Choose Dev → Profile → Developer dashboard to inspect local event counts and replay pending work. Processing runs after writes and on demand. No dedicated worker runs in the background.

After npm run build, run npm run test:production to verify the demo is disabled. The production server is tested only on loopback.
