# Clearweek — Devpost submission copy

## Project title

Clearweek

## Tagline

A weather forecast for your school week.

## Team and category

- **Team name:** Clearweek
- **Hackathon category/track:** School (middle/high school)
- **Team roster:** Verified on the Devpost project page by the project owner.

## Inspiration

When several assessments land close together, students can face a concentrated workload and teachers may have limited visibility into the class's overall schedule. A [Skuola.net survey reported by Open on 27 May 2026](https://www.open.online/2026/05/27/maturandi-studio-notte-maggio-dati-video/) describes students facing two or three tests on the same day. On 29 September 2026, [La Tecnica della Scuola reported](https://www.tecnicadellascuola.it/compiti-assegnati-entro-il-termine-delle-lezioni-no-a-inserimenti-sul-registro-elettronico-nel-pomeriggio-pubblicata-circolare-di-valditara) on an Italian Ministry note calling for tests to be planned together. Clearweek explores a shared way for teachers to see class workload before setting dates.

## What it does

Clearweek is a web app for planning and viewing a class assessment calendar. Teachers can create a class, share separate teacher and student links, add or adjust assessments, and see estimated daily study load. The student link opens a read-only view with a day-by-day study plan. A deterministic scheduling engine estimates preparation workload and offers **Fix my month**, a greedy suggestion for reducing crowded days. The app includes a fictional interactive demo, Italian and English interface text, and light and dark themes.

Each test's estimated study hours are spread over the preparation days before its date. Clearweek adds the resulting daily loads and assigns a forecast of **clear**, **cloudy**, or **storm**. When a teacher considers a date, the app explains its traffic-light status and suggests up to three alternatives.

## How we built it

The app uses React, TypeScript, and Vite. Its pure TypeScript scheduling engine calculates study-hour estimates and scores schedules using daily workload and same-day test penalties. Local mode stores class data in the browser; an optional Supabase adapter shares classes through four RPC functions. The Supabase schema enables row-level security and defines no direct table policies. The test suite covers the engine, data layer, translations, and SQL schema using PGlite, an in-memory PostgreSQL-compatible database.

## Results

On the fictional demo class 3B, the deterministic engine lowers the load score from **74 to 25.33** with three moves. The week of 25 January changes from **storm to clear**. Calm days go from **12/15 to 15/15**.

A reproducible simulation of 500 fictional classes uses seed 42 and eight tests per class. The average load score fell **47%** in a normal-month scenario and **63%** in an end-of-term crunch. Days with two or more tests fell from **1.15 to 0.00 per class** in the normal-month scenario and from **1.89 to 0.00** in the crunch scenario. These results are simulated, not measured in real schools. See [the simulation method and output](https://github.com/Leopardi007AA/clearweek/blob/main/docs/results.md); reproduce them with `npm run simulate` from the repository root.

## Challenges

Making the suggestions explainable rather than a black box; keeping the optimizer deterministic and safe so locked tests never move; and designing a privacy-conscious sharing model without personal accounts.

## Accomplishments

- A working demo with teacher, student, and class-creation experiences.
- A deterministic scheduling engine with automated tests.
- Local storage and an optional RPC-based Supabase integration.
- Italian and English interface text, with light and dark themes.
- Responsive header behavior: desktop controls for language and theme, mobile access to Settings.

## What we learned

Good scheduling advice is mostly about showing the reason. We also learned to describe study-hour estimates and simulated results honestly, including the limits of what they show.

## What's next

Optional school-calendar integrations and further mobile-first improvements.

## Built with

React, TypeScript, Vite, Vitest, Supabase (optional shared-data mode).

## Links and media

- **Live app:** [https://clearweek-tan.vercel.app/](https://clearweek-tan.vercel.app/)
- **Interactive demo:** [https://clearweek-tan.vercel.app/#/demo](https://clearweek-tan.vercel.app/#/demo)
- **Source:** [https://github.com/Leopardi007AA/clearweek](https://github.com/Leopardi007AA/clearweek)
- **Demo video:** [https://youtu.be/mtaJanudwGg](https://youtu.be/mtaJanudwGg)
- **Thumbnail:** `assets/thumbnail-1500x1000.png` (1500×1000)
- **Screenshot 1 — storm week:** `assets/shot-1-storm.png` — The fictional demo calendar shows a heavy assessment week before rescheduling.
- **Screenshot 2 — after optimization:** `assets/shot-2-clear.png` — “Fix my month” spreads the fictional assessments and clears the forecast.
- **Screenshot 3 — Physics placement:** `assets/shot-3-physics.png` — Adding Physics on 27 January shows the workload warning and suggested dates.
- **Screenshot 4 — student view:** `assets/shot-4-student.png` — A phone-frame preview of the read-only student plan.
- **Screenshot 5 — results:** `assets/shot-5-results.png` — Simulated mean workload scores before and after optimization.

The project owner confirms that the thumbnail and five screenshots were uploaded to the Devpost gallery and that their order and crop were checked. The source copies are stored in `docs/devpost/assets/`.

## Final preparation checklist

- [x] Confirm team name and category: Clearweek; School (middle/high school).
- [x] Verify the team roster on Devpost.
- [x] Review the project description and claims against the submitted build.
- [x] Prepare and upload the 1500×1000 thumbnail and five screenshots; review their crop and order.
- [x] Upload the subtitled demo video and add its YouTube link.
- [x] Complete the final A-4 and A-3 checks, as confirmed by the project owner.

The submission text and media are prepared. The final submit action remains on the Devpost project page and is not performed by this repository update.