# Judge Q&A — Clearweek

Use answers that match the submitted build. The figures below describe the checked-in project and the fictional demo; do not present simulated results as measurements from real schools.

### Why not just use Google Calendar?

A calendar shows dates. Clearweek estimates study hours across preparation days, scores the combined class workload, and explains when a proposed date creates a crowded day. It can also suggest alternative dates.

### What is implemented?

Clearweek is a React and TypeScript web app with a teacher calendar, class creation, a read-only student view, and a fictional interactive demo. Its deterministic scheduling engine powers workload estimates, forecasts, date suggestions, and the greedy **Fix my month** flow.

### How does “Fix my month” work?

The engine repeatedly chooses a single date move that lowers the schedule score, while respecting locked assessments and a 14-day candidate limit. It is deterministic but is not guaranteed to find a global optimum.

### Are the results real?

The demo score of 74 → 25.33 is computed from the fictional class 3B. The 500-class scenarios in `docs/results.md` are reproducible simulations using seed 42, not measurements in real schools.

### Did you speak with users?

The team recorded informal conversations with two teachers and five students. This is a small qualitative sample, not a statistically representative study. See `docs/research.md`; its recorded date range is retained as supplied by the team.

### How do you protect class information?

The app uses separate student and teacher access links. Student access is read-only; a teacher code permits edits and must be kept private. The Supabase schema enables row-level security and exposes the client operations through RPC functions, without direct table policies. The current code has no rate-limiting mechanism, so access-code guessing remains a theoretical risk.

### Can a user delete a class?

The current data API can delete an assessment, but it has no operation for deleting an entire class. Do not imply otherwise.

### Is the app accessible?

The project team reports completing the automated axe/Lighthouse checks and manual keyboard, screen-reader, reduced-motion, contrast, zoom, and phone reviews. The recorded automated results are in `docs/COMPLETION_STATUS.md`. These checks are not a third-party certification.

### Did you use AI?

Manus was used as a project-support and coding assistant for parts of the repository, interface copy, documentation, and QA materials. The team remains responsible for the submitted work and for explaining the scheduling model. See `docs/AI_USE.md`.