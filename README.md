# clearweek
Clearweek - the weather forecast for your school week.

## The problem

A 27 May 2026 report by Open, based on a Skuola.net Observatory survey, describes students studying late during the May assessment rush and reports that some students face two or three tests on the same day. On 29 September 2026, La Tecnica della Scuola reported that the Italian Ministry's 28 September note called for collegial planning of tests. Clearweek is designed to help teachers see class workload before setting a test date.

Sources: [Open, 27 May 2026](https://www.open.online/2026/05/27/maturandi-studio-notte-maggio-dati-video/) · [La Tecnica della Scuola, 29 September 2026](https://www.tecnicadellascuola.it/compiti-assegnati-entro-il-termine-delle-lezioni-no-a-inserimenti-sul-registro-elettronico-nel-pomeriggio-pubblicata-circolare-di-valditara)

## What Clearweek is designed to do

The product plan is to let teachers and students:

- See a weekly workload forecast: clear, cloudy, or storm.
- Get an instant traffic light when choosing a test date.
- Compare up to three alternative dates with plain-language reasons.
- Use **Fix my month** to find a calmer schedule.
- Open a read-only student view with a day-by-day study plan.
- Export tests and study-plan entries as an `.ics` calendar file.
- Use a class without creating personal accounts or entering personal data.

The repository currently contains the scheduling engine, data layer, Supabase schema, demo data, tests, and simulation. The user-facing web app has not yet been added, so the features above are product goals and are not available on a deployed site yet.

## How the model works

Each test's estimated study hours are spread evenly across the requested number of preparation days before its date. The engine adds the contributions to calculate each day's study load.

The calendar score is the sum of squared daily loads plus 8 points for every pair of tests scheduled on the same date. A lower score means a more balanced schedule. Squaring the daily load makes a single heavy day count more than several moderate days.

The forecast is **storm** when a day has at least 4 study hours or two or more tests. It is **cloudy** when a day has at least 2.5 study hours. Otherwise, the week is **clear**. The engine also accounts for class notice days, holidays, weekends, and locked tests when evaluating or optimizing dates.

The engine is deterministic: the same input produces the same result. Its optimizer uses a greedy search. It does not guarantee a global optimum.

## Try it

- **Live site:** Not deployed yet. The frontend is not present in the repository.
- **Demo class data:** [`content/demo-class.json`](content/demo-class.json). This is fictional test data, not an interactive demo.
- **Interactive demo link:** Planned; no demo URL is available yet.

## Run the repository locally

Requirements: Node.js and npm.

```bash
npm install
npm test
npm run typecheck
npm run simulate
```

The current `package.json` does not define `npm run dev` or `npm run build`. Those commands will be available when the frontend is added. `npm test` runs the automated test suite. `npm run simulate` reproduces the seeded simulation in [`docs/results.md`](docs/results.md).

## Technology and repository layout

The current kit uses TypeScript, Vitest, and `@supabase/supabase-js`. The frontend stack planned by the team is Vite, React, and TypeScript; it has not yet been integrated.

- `src/engine/` — deterministic scheduling, scoring, forecasts, suggestions, and optimization.
- `src/data/` — shared data interface, local implementation, Supabase implementation, and mode selection.
- `src/i18n/` — Italian and English translation files.
- `supabase/schema.sql` — database tables, row-level security, and RPC functions.
- `content/` — fictional demo-class data.
- `tests/` — engine, data, translations, and schema tests.
- `scripts/` — reproducible simulation and chart generation.
- `docs/ENGINE.md` — explanation of the scheduling engine.
- `docs/results.md` — simulation method and results.

## Data and privacy

Clearweek is designed without personal accounts or personal data. The demo class contains fictional test subjects and dates. Do not enter real people's names in class labels or test subjects.

The local data adapter stores class data in browser storage. The optional Supabase adapter uses four RPC functions: `create_class`, `get_class`, `save_assessment`, and `delete_assessment`. The schema enables row-level security and does not provide direct table access through the client. A student code is read-only; a teacher code can edit the class. These codes are access links, not user accounts.

The repository includes `.env.example` for configuration names. Never commit a `.env` file, Supabase secret key, or `service_role` key. Only a publishable key may be used in browser configuration.

## Results

### Fictional demo class

The deterministic engine scores the fictional demo class at **74** before optimization and **25.33** after three moves. The Italian test is locked and remains in place. The method and reproducible inputs are documented in [`docs/ENGINE.md`](docs/ENGINE.md).

### Simulation of 500 fictional classes

The simulation uses seed 42 and eight tests per fictional class. It compares a normal month, an end-of-term crunch, and a normal month with 30% of tests locked. These are simulation results, not measurements from real schools.

| Scenario | Mean score before → after | Reduction | Tests moved per class |
| --- | ---: | ---: | ---: |
| Normal month (20 school days) | 88.3 → 46.9 | 47% | 3.6 |
| End-of-term crunch (10 school days) | 130.5 → 48.6 | 63% | 5.4 |
| Normal month, 30% locked | 88.3 → 50.8 | 42% | 3.2 |

See [`docs/results.md`](docs/results.md) for the full output, method, and chart. Reproduce the numbers with `npm run simulate`.

## AI use

Manus has been used as an AI coding assistant on this project. The repository does not yet include `docs/AI_USE.md`, so the team's review process and each member's code-explanation responsibilities have not been documented there. The team should complete that declaration before presenting the project.

## Limitations

- The frontend and interactive demo are not yet in this repository, so product workflows cannot currently be used in a browser.
- The optimizer uses a greedy search and does not guarantee the globally best schedule.
- Study hours and test presets are estimates, not measurements of individual students.
- Study spread counts calendar days, not only school days.
- The engine does not account for other subjects' homework, room availability, teacher schedules, trips, or all school rules.
- Class codes can be guessed in theory; the current design has no rate limiting.
- Anyone with the teacher code can edit the class.
- The simulation uses fictional classes and random schedules. It does not measure real schools.
- Shared Supabase mode depends on the configured project and service availability. The local demo data does not require Supabase.

A dedicated `docs/LIMITATIONS.md` has not yet been added.

## Team and license

**Team:** TEAM NAME
**Division:** DIVISION

This project is licensed under the MIT License. See [`LICENSE`](LICENSE).
