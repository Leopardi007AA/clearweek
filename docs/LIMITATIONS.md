# Limitations — Clearweek

The points below describe the repository reviewed on 26 December 2026.

The user interface is not present in this repository, so UI behavior and production status remain unverified.

## Scheduling model

Study hours are estimates supplied for each assessment, not measured student workload.

The engine spreads those hours evenly over the requested number of preparation days.

Preparation days count calendar days, not only school days.

Candidate assessment dates skip weekends and listed holidays.

A score sums squared daily study loads and adds 8 for each pair of tests on the same date.

The optimizer uses greedy single moves and stops when it finds no further move that lowers the score.

It is deterministic for a given input but is not guaranteed to find a global optimum.

It does not move locked assessments and limits candidate dates to 14 days from the original date.

It does not account for homework, teacher availability, rooms, trips, or school-specific rules.

Forecast thresholds are fixed engine constants, not a measure of a student's feelings.

## Defaults and example data

The engine accepts study hours and preparation-day spread as assessment inputs.

This repository does not yet contain the interface that would apply the proposed assessment presets.

The team guide proposes defaults of 2/2, 4/3, 6/4, and 8/7 hours/days for four assessment types.

Those values are estimates, not measurements, and have not been validated in documented teacher interviews.

The demo class is fictional and stored in `content/demo-class.json`.

Its score change from 74 to 25.33 after three moves is reproducible from the checked-in engine and demo data.

The 500-class scenarios in `docs/results.md` use seed 42 and are simulated, not measured in schools.

## Access and storage

Student codes have 8 hexadecimal characters; teacher codes have 12 in the Supabase schema.

No rate-limiting mechanism is defined in this repository, so code guessing is a theoretical risk.

A teacher code permits editing assessments and should be kept private.

Local mode uses browser `localStorage` and does not synchronize across devices.

Supabase is optional. Availability, backups, and inactivity-pause behavior depend on the deployed project and plan.

The data API can delete an assessment but does not implement deletion of a class.

## Product and testing status

The repository contains no front-end interface, deployment URL, or end-to-end browser tests at this revision.

On 26 December 2026, `npm test` passed 55 automated tests and `npm run typecheck` passed in this workspace.

These checks do not establish that a user-facing app works.

No manual device, browser, screen-reader, contrast, or production-site tests are recorded here.

English and Italian localization files exist; this does not verify locale switching in a running interface.