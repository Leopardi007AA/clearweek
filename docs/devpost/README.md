# Devpost draft — Clearweek

> Draft only. Replace every bracketed field with team-confirmed information, and verify claims against the final build before submission. Do not submit placeholders.

## Project title

Clearweek

## Tagline

A weather forecast for your school week.

## Team and category

- **Team name:** Clearweek

- **Hackathon category/track:** School (middle/high school)

- **Team members:** [Invite and verify all teammates in Devpost]

## Inspiration

When several assessments land close together, students can face a concentrated workload and teachers may have limited visibility into the class's overall schedule. Clearweek explores a shared, privacy-conscious way to make that workload easier to see before dates are set.

## What it does

Clearweek is a web app for planning and viewing a class assessment calendar. Teachers can create a class, share separate teacher and student links, add or adjust assessments, and see estimated daily study load. The student view is read-only and presents a 14-day study plan. A deterministic scheduling engine estimates preparation workload and offers a greedy “Fix my month” suggestion to reduce crowded days. The app includes a fictional interactive demo, Italian and English interface text, and automatic, light, and dark themes.

## How we built it

The app uses React, TypeScript, and Vite. The scheduling engine calculates estimated study hours across preparation days and scores a calendar using daily workload and same-day test penalties. Local mode stores class data in the browser; an optional Supabase adapter uses RPC functions. The database schema enables row-level security and intentionally defines no direct table policies. [Confirm the production Supabase setup and security tests before claiming shared mode is live.]

## Challenges and learning

Balancing a useful workload estimate with honest product language was a key constraint: study hours are estimates, not personal measurements. The optimizer is deterministic but greedy and does not claim a globally optimal timetable. The team also had to separate demo/local behavior from cross-device behavior that depends on a configured backend.

## Accomplishments

- A working web interface with teacher, student, and demo experiences.

- A deterministic scheduling and calendar-optimization engine with automated tests.

- A local data mode and an optional RPC-based Supabase integration.

- Italian and English localization and light/dark theme support.

[Keep only items verified in the final submission build. Add specific team accomplishments only with team confirmation.]

## What we learned

[Add specific lessons from the team's actual implementation, testing, and workshop participation. Do not infer attendance from recording summaries.]

## What's next

- Complete the recommended human screen-reader and physical-phone checks; the automated axe, Lighthouse, and responsive checks are recorded in `docs/COMPLETION_STATUS.md`.

- Verify the production database configuration and end-to-end teacher/student flows.

- Gather and report real user feedback only after conducting the relevant research with consent.

## Built with

React, TypeScript, Vite, Vitest, Supabase (optional shared-data mode).

## Links and media

- **Live app:** [https://clearweek-tan.vercel.app/](https://clearweek-tan.vercel.app/)

- **Demo:** [https://clearweek-tan.vercel.app/#/demo](https://clearweek-tan.vercel.app/#/demo)

- **Source:** [https://github.com/Leopardi007AA/clearweek](https://github.com/Leopardi007AA/clearweek)

- **Demo video:** [YouTube URL — add after upload]

- **Thumbnail (1500×1000):** `assets/thumbnail-1500x1000.png` [ready in the repository; upload to the Devpost project thumbnail/media area]

- **Screenshot 1 (storm week):** `assets/shot-1-storm.png` — The demo calendar highlights the heavy week of 25 January before rescheduling.

- **Screenshot 2 (after optimization):** `assets/shot-2-clear.png` — “Fix my month” spreads the fictional assessments and turns the forecast clear.

- **Screenshot 3 (Physics placement):** `assets/shot-3-physics.png` — Adding Physics on 27 January shows the red workload warning and three suggested dates.

- **Screenshot 4 (student view):** `assets/shot-4-student.png` — A phone-frame preview of the read-only student plan.

- **Screenshot 5 (results):** `assets/shot-5-results.png` — Simulation chart comparing mean workload scores before and after optimization.

All six PNGs use fictional demo content, have the required dimensions, and are stored in `docs/devpost/assets/`. Add the five screenshots to the project's Devpost gallery/media section, and set the thumbnail in the project media/thumbnail field. This repository folder is only the handoff location; it does not itself upload images to Devpost.

## Final submission checklist

- [ ] Confirm official team name and category.

- [ ] Invite all teammates in Devpost and verify the team roster.

- [ ] Replace placeholders and confirm all claims with the team.

- [x] Prepare the 1500×1000 thumbnail and five 1600×1000 screenshots in `assets/`.

- [ ] Upload the thumbnail and five screenshots to the Devpost project page, then check their displayed crop/order.

- [ ] Add the subtitled YouTube video link.

- [ ] Run A-4 and final A-3 with the exact prompt text supplied by A.

- [ ] Submit on 17 January only after teammate review.

