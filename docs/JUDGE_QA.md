# Judge Q&A — evidence-based draft

Use answers that match the final submitted build. The reviewed repository has no front-end interface yet, so describe its current state honestly.

### Why not just use Google Calendar?
A calendar shows events. Clearweek's engine is designed to estimate study load across preparation days, score a schedule, and suggest alternative assessment dates. The student-facing calendar and study-plan experience is planned but is not implemented in this repository revision.

### What is technically implemented?
The repository contains a deterministic TypeScript scheduling engine, local and Supabase data adapters, a database schema, localization strings, tests, demo data, and a seeded simulation. The user interface is not present yet.

### Did you speak with users?
No interview results are documented in this branch. Do not claim user interviews until the team has actually completed and recorded them. Afterward, give exact counts and describe the conversations as informal, not a statistical study.

### How do you know the study-hour estimates are right?
The values are estimates, not measurements. They can be supplied as inputs to the engine. The proposed interface presets have not been validated in documented teacher interviews.

### How does “Fix my month” work?
The engine repeatedly chooses a single date move that lowers its score, while respecting locked assessments and the 14-day candidate limit. The greedy optimizer is deterministic but is not guaranteed to find a global optimum.

### Are the results real?
The demo score of 74 → 25.33 is computed from the checked-in fictional demo class. The 500-class scenarios in `docs/results.md` are simulated with seed 42, not measured in real schools.

### How do you protect class information?
The intended Supabase schema uses separate student and teacher codes, row-level security, no direct table policies, and four client RPC functions. The student code is read-only; the teacher code permits edits. Keep the teacher code private. A deployment and UI privacy review is still needed.

### Can a user delete a class?
The current data API can delete an assessment but has no class-deletion operation. Do not imply otherwise.

### Is the app accessible?
No running interface is present in this repository revision, and no manual accessibility audit is recorded. Do not claim accessibility conformance until the finished app is tested.

### Did you speak with users or validate presets?
Answer from actual notes only. At this revision, interviews and preset validation are pending. The proposed values are described as estimates.

### Did you use AI?
Manus assisted this contribution with repository review, localization wording suggestions, and draft documentation. The repository history does not establish whether AI was used for earlier code. Update the team disclosure to cover the whole project accurately.