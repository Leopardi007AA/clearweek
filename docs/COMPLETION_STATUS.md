# Clearweek completion status

Status as of 27 December 2026. This file distinguishes repository evidence from manual, production, and teammate-dependent checks. Automated checks do not replace a physical-device or human screen-reader review.

## Repository, deployed app, and completed checks

- [x] **Responsive React web app is present in the repository.** The interface, routing, calendar, demo, class-creation flow, local data mode, and optional Supabase adapter are present. The former statement that no interface exists is obsolete.
- [x] **Public site and demo respond.** `https://clearweek-tan.vercel.app/` returned HTTP 200. The demo URL `https://clearweek-tan.vercel.app/#/demo` opened in headless Chromium and was directly reloaded.
- [x] **Responsive overflow checked on the current local production build.** Playwright checked landing (`#/`), create class (`#/new`), demo (`#/demo`), fictional teacher (`#/t/9HF3DEMO2027`), fictional student (`#/c/K7M2QXPA`) and not-found at widths 360, 390, 640, 768, 900, 1024, 1280 and 1440 px, plus 844×390 landscape. No horizontal overflow was found. This is Chromium emulation, not a physical-phone test.
- [x] **Build/test/typecheck after B-9 changes:** Vite production build passed; 55/55 tests passed; TypeScript typecheck passed. No engine, data or test files were changed.
- [x] **Production bundle:** generated JS entry 493,647 bytes (142.48 kB gzip); CSS 41,153 bytes (8.55 kB gzip). Lazy chunks: TeacherCalendar 12,039 bytes, AddAssessmentDialog 6,083 bytes, FixDialog 5,984 bytes, ShareDialog 1,622 bytes. The optimizer and share dialogs are split from the entry bundle.
- [x] **B-9 axe-core scan (local production build, Playwright, Chromium, 27 Dec 2026):** 6 routes × 2 themes (light/dark) and Settings, Share, Fix my month, Add a test dialogs × 2 themes. **Zero axe violations in every final scan.** Some scans had 1–2 `incomplete` items; these are axe items needing manual review, not violations. Themes were switched through the visible theme control before each scan.
- [x] **Keyboard/focus smoke test:** first Tab shows the skip-to-content link; Settings button has visible focus; Enter opens Settings; Tab and Shift+Tab stay within the dialog; Escape closes it and restores focus to Settings. Reduced-motion preference was enabled during the final automated checks. This did not exhaustively verify every control and every dialog using all four keys.
- [x] **B-9 Lighthouse mobile, local production build, Chromium:** landing accessibility 100, performance 96; demo accessibility 100, performance 93. Landing CLS 0 (after making the landing page eager to prevent the footer jump); demo CLS 0. Both performance scores exceed the guide's threshold of 85; accessibility scores exceed 95. The audit was rerun after the CLS fix.
- [ ] **Manual accessibility review still recommended:** axe reports incomplete checks for some pages/dialogs (principally contrast/manual review). No critical/serious axe violations remain, but human review with assistive technology and device testing is not evidenced here.
- [ ] **Physical phone check.** Verify the deployed demo and direct reload of `#/demo` on the user's phone; emulated Chromium does not satisfy this.
- [x] **Database schema source evidence.** `supabase/schema.sql` enables RLS on both tables and deliberately creates no policies. This does not prove the deployed Supabase project's live configuration or that direct REST access fails.

## Remaining technical checks

- [ ] **Production Supabase setup and end-to-end testing.** Requires C to provide the European-region project URL and publishable `sb_publishable_…` key, apply the schema, test RPCs, confirm live RLS/no policies, and verify direct table access fails. Never use or share an `sb_secret_…` key in the browser.
- [ ] **Production environment and keepalive.** The GitHub Actions workflow expects repository secrets `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`; it calls `get_class` with a non-existent code on manual or scheduled runs. Secrets are not present in the repository and this workflow has not been run here. Vercel configuration/redeploy also awaits C's project values.

## Design, accessibility, and submission assets

- [x] **B-10 image assets exist** in `docs/devpost/assets/`: `thumbnail-1500x1000.png` (1500×1000) and `shot-1-storm.png` through `shot-5-results.png` (each 1600×1000). Files use only the fictional demo dataset and contain no real names, emails, browser chrome, bookmarks or notifications. `shot-5-results.png` is based on the existing `docs/img/results.png` chart. Each file was dimension-checked; the thumbnail and representative screenshots were visually inspected.
- [ ] **Screenshot review on a phone-sized actual device and A coordination** remain advisable before final Devpost upload. The Physics screenshot shows the red warning and three fictional date suggestions; it is a browser screenshot, not a separate fixture.

## Documentation and team-dependent work

- [x] **Devpost and video draft materials created** under `docs/devpost/` and `docs/video/`; fields needing official team, category, final evidence, and prompt text remain for completion.
- [ ] **Team identity/category.** README still contains `TEAM NAME` and `DIVISION`; the actual official values were not supplied and must not be guessed.
- [ ] **Workshop requirements and attendance.** `docs/workshops.md` summarizes six recorded sessions. These summaries do not establish which seven sessions count, live attendance, or how attendance/bonus eligibility is recorded. Confirm on the event Discord.
- [ ] **Research, interview, judge rehearsal, and attendance claims.** No interview results, attendance evidence, or spoken rehearsal is recorded here.
- [ ] **A-4/A-3 submission prompts.** Run after the Devpost submission using the exact prompt text from A; that text is not available in the repository context.

## Repository ownership and collaboration

- `architecture.md` and `requirements.md` are left unchanged. Git history attributes their tracked addition to Samueleostili in commit `2b963e2` (`feat: complete responsive Clearweek frontend`). Confirm with that teammate whether they should remain at the root before any move or removal.
- No open GitHub pull requests were found at the time of the earlier review. No changes have been merged in this task.
- No commit or push has been made for the current B-9/B-10 changes.

## Next evidence to collect

1. From C: EU Supabase URL and publishable key, successful schema/RPC tests, project RLS/no-policy setting, and proof direct `classes` fetch is denied.
2. After credentials are provided: configure only the approved Vercel variables and GitHub Actions secrets; redeploy and manually dispatch the keepalive workflow once.
3. From A: official team name/category, agreement on asset capture, and exact A-4/A-3 prompts.
4. Complete human contrast/screen-reader review and verify the demo on a physical phone.
5. On Discord: verify the seven qualifying workshops and the official attendance recording procedure.
6. Before submission: confirm Devpost team invitations and fields, publish the subtitled video to YouTube, submit Devpost, then complete A-4/A-3.
