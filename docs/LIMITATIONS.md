# Limitations — Clearweek

This document describes the current Clearweek repository and web app as of 29 December 2026. It records product limits, not a legal privacy notice or an independent security certification.

## Scheduling model

- Study hours are estimates entered for each assessment; they are not measurements of an individual student's workload.
- The engine spreads study hours evenly over the requested preparation days. Preparation days count calendar days, not only school days.
- Candidate assessment dates skip weekends and listed holidays, respect the class notice period, and remain within 14 days of the original date.
- A schedule score sums squared daily study loads and adds 8 points for every pair of tests on the same date. Lower scores mean a more balanced schedule under this model.
- The optimizer is deterministic and greedy. It stops when it finds no single move that lowers the score; it is not guaranteed to find a global optimum.
- Locked assessments do not move. The model does not account for all other homework, teacher availability, rooms, trips, or school-specific rules.
- Forecast thresholds are fixed engine constants, not a measure of a student's feelings.

## Defaults and example data

The engine accepts study hours and preparation-day spread as inputs. The interface includes assessment presets, but their values are estimates, not measurements. The fictional demo class is stored in `content/demo-class.json`.

The demo score change from 74 to 25.33 after three moves is reproducible from the checked-in engine and demo data. The 500-class scenarios in `docs/results.md` use seed 42 and are simulations, not measurements from schools.

## Access and storage

- Local mode stores class data in the current browser's `localStorage`; it does not synchronize across devices.
- Supabase is optional and supports shared classes through the configured project. Availability depends on that project and its service plan.
- The app uses separate student and teacher access codes. A student code is read-only; anyone with a teacher code can edit assessments and should keep it private.
- The codes are access links, not personal accounts. They can theoretically be guessed; the current design has no rate-limiting mechanism.
- The data API can delete an assessment but does not implement deletion of an entire class.
- The fictional demo does not require Supabase. Do not place real names, emails, grades, or sensitive information in class labels or assessment subjects.

## Testing and evidence

The repository includes a React/TypeScript interface, scheduling engine, local and optional Supabase data adapters, SQL schema, tests, documentation, and reproducible simulation material. On 29 December 2026, the test suite passed 55 tests, TypeScript typecheck passed, and the Vite production build completed. The build emitted a non-blocking notice about mixed static and dynamic imports of `src/ui/pages.tsx`; it did not fail.

The production site is deployed on Vercel. Browser emulation and manual checks are recorded in `docs/COMPLETION_STATUS.md` and `docs/QA_CHECKLIST.md`. The team-reported completion of manual checks is not an independent third-party certification. Shared Supabase mode also depends on the configured project; do not infer service availability from the local demo.