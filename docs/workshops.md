# Workshop takeaways — sourced recording review

Six past Cosmo Hacks 2026 sessions are summarized below from content-level evidence on the official event channel. The Momen, Defold, GradBuddy, IMC FRC 4191, and Building with AI summaries use the published recording transcripts. The Formaloo session was reviewed using audio/visual analysis of the official recording; it is not a verbatim transcript. Review date: 29 December 2026. The Clearweek suggestions are practical interpretations, not claims made by the speakers or endorsements of a particular tool.

The project owner confirms that the team's qualifying workshop attendance and official recording requirements have been completed. These summaries document recording review and are not themselves attendance proof. The future session listed below is not represented as completed.

## Formaloo workshop — 19 December 2026

- **Recording:** [Official Cosmo Hacks recording](https://www.youtube.com/watch?v=wYbwpWnOYa4) (Formaloo segment begins at approximately 04:57 in the 50:59 video).
- **Evidence:** Official recording reviewed using audio/visual analysis; not a verbatim transcript. The segment covered no-code data-driven apps, AI integrations, and product-idea validation.
- **Three practical takeaways for Clearweek:**
  1. Validate one minimal version of a feature with target users before expanding it; the speaker described an example where most initial features were rejected by the market.
  2. Compare alternatives by what they do well and poorly to identify a specific unmet need.
  3. Learn the domain and recurring pain points of one user group before committing to a solution.
- **One improvement possible in 30 minutes:** Pick one Clearweek user problem and compare two existing alternatives to identify a testable gap.
- **One trap to avoid:** Adding features before checking whether users need them.
- **Attendance:** Confirmed by the project owner through the event's official process; this recording note is not attendance proof.

## Momen workshop — 19 December 2026

- **Recording:** [Official Cosmo Hacks recording and transcript](https://www.youtube.com/watch?v=03gzzi9ZMHs) (43:18).
- **Evidence:** Published recording transcript. It includes a full-stack app walkthrough covering data models, row-level permissions, AI agents/action flows, design tokens, and testing/debugging.
- **Three practical takeaways for Clearweek:**
  1. Define core records, relationships, and user roles first; make read/create/update/delete permissions explicit.
  2. Use a research-and-plan-first workflow for AI-assisted changes: specify constraints, clarify options, and review the approach before implementation.
  3. Test a representative end-to-end workflow, inspect inputs/outputs/logs, and check both success and failure paths rather than judging generated code by appearance.
- **One improvement possible in 30 minutes:** Trace and test one important Clearweek workflow end to end, then fix one access-control or failure-path issue.
- **One trap to avoid:** Blindly chaining complex logic on the front end or accepting unreviewed AI changes.
- **Attendance:** Confirmed by the project owner through the event's official process; this recording note is not attendance proof.

## Defold workshop — 20 December 2026

- **Recording:** [Official Cosmo Hacks recording and transcript](https://www.youtube.com/watch?v=yHUqFhCDbbQ) (39:34). The [event schedule](https://cosmohacks.devpost.com/) lists the session at 10:30 AM CST.
- **Evidence:** Published recording transcript covering the Defold editor, project starters, collections, game objects/components, Lua, assets, and debugging.
- **Three practical takeaways for Clearweek:**
  1. For a small prototype, begin with an appropriate starter, tutorial, or sample instead of inventing project structure from scratch.
  2. Separate interface/scene elements and behavior into understandable components or modules; keep responsibilities clear.
  3. Use build output, console messages, and debugging tools to isolate problems instead of making broad untested changes.
- **One improvement possible in 30 minutes:** Prototype and test one small Clearweek interaction using the existing web stack; the transferable lesson is to keep the prototype small, not to migrate Clearweek to Defold.
- **One trap to avoid:** Reaching for advanced native extensions before a basic prototype needs them.
- **Attendance:** Confirmed by the project owner through the event's official process; this recording note is not attendance proof.

## GradBuddy — “Packing Your Knapsack for College: Big Life Decisions as Optimization Problems” — 20 December 2026

- **Recording:** [Official Cosmo Hacks recording and transcript](https://www.youtube.com/watch?v=jUd-NmgqXrM) (40:12). The [event schedule](https://cosmohacks.devpost.com/) lists the session at 12:30 PM CST.
- **Evidence:** Published recording transcript. Examples included weekly planning, college-application trade-offs and correlated risk, borrowing/interest, and an API demonstration.
- **Three practical takeaways for Clearweek:**
  1. Frame a planning choice by naming the decision, the outcome to improve, and real constraints such as time, budget, and non-negotiable needs.
  2. Show trade-offs and assumptions rather than presenting one opaque score; let users compare alternatives against more than one goal.
  3. Let users test several combinations and consider correlated risks; small changes in assumptions can change which plan looks best.
- **One improvement possible in 30 minutes:** Draft a one-page planning worksheet with a goal, constraints, and two alternatives.
- **One trap to avoid:** Optimizing one metric (such as a low monthly payment) while hiding total cost or other goals.
- **Attendance:** Confirmed by the project owner through the event's official process; this recording note is not attendance proof.

## IMC FRC 4191 — “AI Applications in FRC” — 20 December 2026

- **Recording:** [Official Cosmo Hacks recording and transcript](https://www.youtube.com/watch?v=ISfEmrhGCZo) (33:29). The [event schedule](https://cosmohacks.devpost.com/) lists the session at 2:30 PM CST.
- **Evidence:** Published recording transcript covering robot-log analysis, camera/sensor synchronization, design review/simulation, and team operations.
- **Three practical takeaways for Clearweek:**
  1. AI can help analyze structured logs or recurring metrics to surface possible anomalies, but findings should be checked against the underlying data.
  2. Use AI as a second-pass reviewer for design or workflow risks; keep people responsible for correctness, safety, and final decisions.
  3. Ground AI assistance in organized, permission-appropriate records and require human review before any consequential action or external communication.
- **One improvement possible in 30 minutes:** Test one repetitive Clearweek report against a small, sanitized dataset and verify each AI observation.
- **One trap to avoid:** Treating plausible AI output as correct without review, or automating messages without human approval.
- **Attendance:** Confirmed by the project owner through the event's official process; this recording note is not attendance proof.

## Building with AI — Satyam Sharma — 20 December 2026

- **Recording:** [Official Cosmo Hacks recording and transcript](https://www.youtube.com/watch?v=2WvzFhArMBU) (20:28). The [event schedule](https://cosmohacks.devpost.com/) lists the session at 4:00 PM CST.
- **Evidence:** Published recording transcript covering requirements/exclusions, AI-led clarification, incremental implementation, reviewing changes, deterministic checks, and regression tests.
- **Three practical takeaways for Clearweek:**
  1. Write feature requirements that say what the user needs, what the feature must do, and what it must not do; avoid vague one-shot build requests.
  2. Ask clarifying questions about uncertain or risky product decisions, then turn agreed requirements into testable acceptance checks.
  3. Build in small steps, review relevant changes, and turn discovered failures into deterministic regression tests.
- **One improvement possible in 30 minutes:** Choose one Clearweek feature and write its must-do/must-not requirements plus one testable acceptance check.
- **One trap to avoid:** Trusting a plausible first result or one-shot AI build without validating its assumptions.
- **Attendance:** Confirmed by the project owner through the event's official process; this recording note is not attendance proof.

## Upcoming session

The Thunderstrike FTC 33535 mechanical-design workshop remains scheduled for **18 January 2027 at 10:30 AM CST**. As of 29 December 2026 it is still in the future, so no takeaways or attendance claim are recorded for it. Check the official [Cosmo Hacks event page](https://cosmohacks.devpost.com/) and [YouTube channel](https://www.youtube.com/@cosmohacks2026) after the session for any recording and applicable attendance/takeaway requirements.