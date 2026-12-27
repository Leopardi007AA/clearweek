# Clearweek starter kit

This folder is the skeleton of the GitHub repository. It is already tested:

```
npm install
npx vitest run          # 30 tests: engine, local data API, i18n and the SQL schema on a real Postgres
npx tsx scripts/simulate.ts   # reproducible simulation (seed 42), ~15 seconds
```

| Folder / file | Owner | What it is |
| --- | --- | --- |
| `src/engine/engine.ts` | C | The scheduling brain. Pure functions, no dependencies. |
| `src/data/types.ts`, `src/data/api.local.ts` | C | The ONLY way the UI touches data. Local version works with no backend. |
| `supabase/schema.sql` | C | Database + security, one paste in the Supabase SQL Editor. |
| `tests/` , `scripts/simulate.ts` | C | Proof that it works (tests) and numbers for the video (simulation). |
| `src/i18n/en.json`, `it.json` | D | Every UI string, in English and Italian, same keys (a test checks it). |
| `.github/workflows/test.yml` | A | GitHub runs the tests on every Pull Request. |
| `.github/workflows/keepalive.yml` | A | Daily ping so the free Supabase project does not pause (needs 2 secrets). |
| `src/styles/tokens.css` | B | Colours, type, spacing. Contrast measured. |
| `content/demo-class.json` | D | The fictional class used in the demo and the video. |
| `.env.example` | C | Names of the two public Supabase values. |
| `LICENSE` | A | MIT. |

Rules: nobody edits files owned by someone else without asking in the group chat. Everybody works on a branch and opens a Pull Request.
