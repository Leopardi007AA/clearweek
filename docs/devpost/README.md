# Devpost draft — Clearweek

> Draft only. Replace every bracketed field with team-confirmed information, and verify claims against the final build before submission. Do not submit placeholders.

## Project title
Clearweek

## Tagline
A weather forecast for your school week.

## Team and category
- **Team name:** [OFFICIAL TEAM NAME — confirm with A]
- **Hackathon category/track:** [OFFICIAL CATEGORY — confirm with A]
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
- Complete accessibility and responsive checks across 360–1440 px.
- Verify the production database configuration and end-to-end teacher/student flows.
- Gather and report real user feedback only after conducting the relevant research with consent.

## Built with
React, TypeScript, Vite, Vitest, Supabase (optional shared-data mode).

## Links and media
- **Live app:** https://clearweek-tan.vercel.app/
- **Demo:** https://clearweek-tan.vercel.app/#/demo
- **Source:** https://github.com/Leopardi007AA/clearweek
- **Demo video:** [YouTube URL — add after upload]
- **Thumbnail (1500×1000):** `assets/thumbnail.png` [not yet created]
- **Five screenshots:** `assets/` [not yet captured; coordinate with A and remove names, email addresses, and browser chrome]

## Final submission checklist

- [ ] Confirm official team name and category.
- [ ] Invite all teammates in Devpost and verify the team roster.
- [ ] Replace placeholders and confirm all claims with the team.
- [ ] Add approved 1500×1000 thumbnail and five clean screenshots.
- [ ] Add the subtitled YouTube video link.
- [ ] Run A-4 and final A-3 with the exact prompt text supplied by A.
- [ ] Submit on 17 January only after teammate review.
