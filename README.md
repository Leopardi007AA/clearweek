# clearweek
Clearweek - the weather forecast for your school week.

## The problem

A 27 May 2026 report by Open, based on a Skuola.net Observatory survey, describes students studying late during the May assessment rush and reports that some students face two or three tests on the same day. On 29 September 2026, La Tecnica della Scuola reported that the Italian Ministry's 28 September note called for collegial planning of tests. Clearweek is designed to help teachers see class workload before setting a test date.

Sources: [Open, 27 May 2026](https://www.open.online/2026/05/27/maturandi-studio-notte-maggio-dati-video/) · [La Tecnica della Scuola, 29 September 2026](https://www.tecnicadellascuola.it/compiti-assegnati-entro-il-termine-delle-lezioni-no-a-inserimenti-sul-registro-elettronico-nel-pomeriggio-pubblicata-circolare-di-valditara)

## What the web app does

The [Clearweek web app](https://clearweek-tan.vercel.app/) is deployed on Vercel. The landing page links to an interactive demo and the class-creation form.

- The teacher calendar shows a monthly schedule, weekly workload forecasts, and daily study hours. Teachers can add, edit, lock, and remove assessments, set holidays and notice days, and use **Fix my month** to find a less crowded schedule.
- Class creation generates separate teacher and student links. The teacher link can edit the calendar; the student link opens a read-only view.
- The student view shows a 14-day study plan and lets students export calendar entries as an `.ics` file or share the view.
- The interface supports Italian and English, with automatic, light, and dark themes.

The demo uses fictional class data. In local mode, class data is stored in the browser. Sharing data across devices requires a configured Supabase project.

## How the model works

Each test's estimated study hours are spread evenly across the requested number of preparation days before its date. The engine adds the contributions to calculate each day's study load.

The calendar score is the sum of squared daily loads plus 8 points for every pair of tests scheduled on the same date. A lower score means a more balanced schedule. Squaring the daily load makes a single heavy day count more than several moderate days.

The forecast is **storm** when a day has at least 4 study hours or two or more tests. It is **cloudy** when a day has at least 2.5 study hours. Otherwise, the week is **clear**. The engine also accounts for class notice days, holidays, weekends, and locked tests when evaluating or optimizing dates.

The engine is deterministic: the same input produces the same result. Its optimizer uses a greedy search. It does not guarantee a global optimum.

## Try it

- **Live site:** [clearweek-tan.vercel.app](https://clearweek-tan.vercel.app/)
- **Interactive demo:** [Open the sample calendar](https://clearweek-tan.vercel.app/#/demo). It uses fictional class data.
- **Demo data file:** [`content/demo-class.json`](content/demo-class.json).

## Run the repository locally

Requirements: Node.js and npm.

```bash
npm install
npm run dev
npm test
npm run typecheck
npm run simulate
npm run build
```

`npm run dev` starts the Vite development server. `npm test` runs the automated test suite. `npm run typecheck` checks TypeScript without emitting files. `npm run simulate` reproduces the seeded simulation in [`docs/results.md`](docs/results.md). `npm run build` creates the production bundle in `dist/`.

## Technology and repository layout

The app uses React, TypeScript, and Vite. Vitest runs the tests, and `@supabase/supabase-js` supports the optional shared-data mode.

- `src/ui/` — React pages, calendar, dialogs, routing, and interface components.
- `src/styles/` — application styles.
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

Manus has been used as an AI coding and project-support assistant on Clearweek. See [`docs/AI_USE.md`](docs/AI_USE.md) for the current disclosure and the team's remaining review responsibilities. Each teammate should confirm that the disclosure accurately covers their own contributions before submission.

## Limitations

- Local mode stores class data in the current browser and does not synchronize it across devices. Shared use requires Supabase configuration.
- The optimizer uses a greedy search and does not guarantee the globally best schedule.
- Study hours and test presets are estimates, not measurements of individual students.
- Study spread counts calendar days, not only school days.
- The engine does not account for other subjects' homework, room availability, teacher schedules, trips, or all school rules.
- Class codes can be guessed in theory; the current design has no rate limiting.
- Anyone with the teacher code can edit the class.
- The simulation uses fictional classes and random schedules. It does not measure real schools.
- Shared Supabase mode depends on the configured project and service availability. The local demo data does not require Supabase.

See [`docs/LIMITATIONS.md`](docs/LIMITATIONS.md) for the detailed limitations.

## Team and license

**Team:** Clearweek
**Division:** Middle/High School

This project is licensed under the MIT License. See [`LICENSE`](LICENSE).
