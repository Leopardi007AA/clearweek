# AI use — Clearweek

Manus, an AI assistant, was used as a project-support and coding tool on Clearweek. Its documented contributions include repository review, implementation and refinement of interface copy, drafting and updating project documentation, and preparation of QA, research, workshop, and judge-question materials. Manus also assisted with website and repository changes described in the project's commit history. This disclosure concerns work on the Clearweek project, not only one isolated task.

The project team reviewed this disclosure for the submission and confirmed its description of the AI assistance used by the team. It does not claim that every line of code, test, design, model decision, simulation input, or media asset was produced by AI.

## Human responsibility and review

The team remains responsible for the problem definition, product behavior, scheduling model, thresholds, database and security decisions, user research, results, and submission claims. Team members reviewed the submitted AI-assisted material and remain responsible for explaining it. AI-generated material is not presented as user research, participant quotations, workshop attendance, test results, or accessibility evidence unless the team independently established those claims.

## Verification and limits

The repository contains a React and TypeScript interface, deterministic scheduling engine, local and optional Supabase data adapters, tests, documentation, and simulation materials. The automated checks rerun for this release passed 55 tests, TypeScript typecheck, and the Vite production build; the reproducible simulation output is in `docs/results.md`. These checks do not replace human review or manual QA.

The project team reports that the submission-related research, workshop, mobile, accessibility, and Supabase checks have been completed. The supporting status and evidence limits are recorded in `docs/COMPLETION_STATUS.md`. The interview date range is retained as provided by the team.