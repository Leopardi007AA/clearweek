# Clearweek — developer start

Clearweek is a working React, TypeScript, and Vite web app. Run the checks from the repository root:

```bash
npm ci
npm test                 # 55 automated tests
npm run typecheck
npm run simulate         # reproducible simulation, seed 42
npm run build
```

The SQL-schema tests use PGlite, an in-memory PostgreSQL-compatible database. They do not replace a live Supabase deployment check. The latest results and production status are recorded in `docs/COMPLETION_STATUS.md`.

| Folder / file | Owner | What it is |
| --- | --- | --- |
| `src/engine/engine.ts` | C | Deterministic scheduling, scores, forecasts, suggestions, and optimization. |
| `src/data/` | C | Local and optional Supabase data adapters. |
| `supabase/schema.sql` | C | Database schema, row-level security, and RPC functions. |
| `tests/`, `scripts/simulate.ts` | C | Automated tests and reproducible simulation. |
| `src/i18n/en.json`, `it.json` | D | English and Italian interface strings; tests check key parity. |
| `.github/workflows/test.yml` | A | Runs tests and typecheck on pushes and pull requests. |
| `.github/workflows/keepalive.yml` | A | Scheduled Supabase ping; requires repository secrets and valid project configuration. |
| `src/styles/tokens.css` | B | Color, typography, and spacing tokens. Accessibility results are summarized in `docs/COMPLETION_STATUS.md`. |
| `content/demo-class.json` | D | Fictional class used by the demo. |
| `.env.example` | C | Safe names and examples for public Supabase configuration; values are intentionally nonfunctional. |
| `LICENSE` | A | MIT License. |

Repository changes should follow the team's branch and review process. Never commit `.env` files, Supabase secret keys, or service-role keys.