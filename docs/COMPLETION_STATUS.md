# Clearweek completion status

Status as of 26 December 2026. This file distinguishes repository evidence from manual, production, and teammate-dependent checks. A prepared checklist is not evidence of a completed test.

## Repository, deployed app, and completed checks

- [x] **Responsive React web app is present in the repository.** The interface, routing, calendar, demo, class-creation flow, local data mode, and optional Supabase adapter are present. This corrects the obsolete statement that no interface exists.
- [x] **Public site and demo respond.** `https://clearweek-tan.vercel.app/` returned HTTP 200. The demo URL `https://clearweek-tan.vercel.app/#/demo` opened in headless Chromium and was reloaded directly.
- [x] **Responsive overflow check across app views.** Chromium checked landing (`#/`), class creation (`#/new`), demo (`#/demo`), fictional student view (`#/c/K7M2QXPA`), and fictional teacher demo (`#/t/9HF3DEMO2027`) at widths 360, 390, 768, 1024, 1280, and 1440 px. No document/body horizontal overflow was observed in those routes and viewports. This is a browser check, not a guarantee for every device/browser or every transient dialog state.
- [x] **One Lighthouse run on the public demo route.** On 26 December 2026, Lighthouse reported accessibility 100 and performance 91 for `https://clearweek-tan.vercel.app/#/demo` in the Sandbox's headless Chromium. This is one route/run, not the required all-screen axe/Lighthouse audit; the performance score is not claimed as an accessibility score.
- [x] **Limited keyboard/theme interaction check.** The first Tab reached the skip-to-content link; opening Settings placed focus on its Close button; Escape closed the dialog; selecting dark theme applied `data-theme="dark"` to the document. This does not establish full keyboard-only usability or complete focus trapping/restoration for every dialog.
- [x] **Repository checks rerun on 26 December 2026:** 55 tests passed, TypeScript typecheck passed, and `npm run build` passed.
- [x] **Database schema source evidence.** `supabase/schema.sql` enables RLS on both tables and deliberately creates no policies. This does not prove the deployed Supabase project's live configuration or that direct REST access fails.

## Remaining technical checks

- [ ] **Full B-9 audit.** Run axe and Lighthouse on every screen and relevant dialog/state. Record the exact URLs, viewport, browser, date, and results. The single Lighthouse accessibility score of 100 above does not satisfy this item.
- [ ] **Expanded manual accessibility review.** Complete keyboard-only navigation, visible focus across all controls, focus behavior when dialogs open/close, Escape in each dialog, and dark-theme contrast/legibility. Only the limited checks described above are recorded.
- [ ] **Mobile-device check.** Verify the demo and a direct reload of `#/demo` on the user's phone; the Sandbox browser check is not a physical-phone test.
- [ ] **Production Supabase setup and end-to-end testing.** Requires C to provide the European-region project URL and publishable `sb_publishable_…` key, apply the schema, test RPCs, confirm live RLS/no policies, and verify direct table access fails. Never use or share an `sb_secret_…` key in the browser.
- [ ] **Production environment and keepalive.** The GitHub Actions workflow expects repository secrets `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`; it calls `get_class` with a non-existent code on manual or scheduled runs. Secrets are not present in the repository and this workflow has not been run here. Vercel configuration/redeploy also awaits C's project values.

## Design, accessibility, and submission assets

- [ ] **B-10 submission assets.** `docs/devpost/assets/` is reserved for the 1500×1000 thumbnail and five clean screenshots. Coordinate capture with A. Do not include names, email addresses, real class codes, browser tabs, or personal notifications. No submission images are claimed as completed.

## Documentation and team-dependent work

- [x] **Devpost and video draft materials created** under `docs/devpost/` and `docs/video/`; fields needing official team, category, final evidence, and prompt text remain marked for completion.
- [ ] **Team identity/category.** README still contains `TEAM NAME` and `DIVISION`; the actual official values were not supplied and must not be guessed.
- [ ] **Workshop requirements and attendance.** `docs/workshops.md` summarizes six recorded sessions. These summaries do not establish which seven sessions count, live attendance, or how attendance/bonus eligibility is recorded. Confirm on the event Discord.
- [ ] **Research, interview, judge rehearsal, and attendance claims.** No interview results, attendance evidence, or spoken rehearsal is recorded here.
- [ ] **A-4/A-3 submission prompts.** Run after the Devpost submission using the exact prompt text from A; that text is not available in the repository context.

## Repository ownership and collaboration

- `architecture.md` and `requirements.md` are left unchanged. Git history attributes their tracked addition to Samueleostili in commit `2b963e2` (`feat: complete responsive Clearweek frontend`). Confirm with that teammate whether they should remain at the root before any move or removal.
- No open GitHub pull requests were found at the time of this review. No changes have been merged in this task.

## Next evidence to collect

1. From C: EU Supabase URL and publishable key, successful schema/RPC tests, project RLS/no-policy setting, and proof direct `classes` fetch is denied.
2. After credentials are provided: configure only the approved Vercel variables and GitHub Actions secrets; redeploy and manually dispatch the keepalive workflow once.
3. From A: official team name/category, agreement on asset capture, and exact A-4/A-3 prompts.
4. Record full axe/Lighthouse results for all routes/states; complete keyboard, focus, Esc, and dark-theme accessibility checks.
5. On Discord: verify the seven qualifying workshops and the official attendance recording procedure.
6. Before submission: confirm Devpost team invitations and fields, capture clean assets, publish the subtitled video to YouTube, submit Devpost, then complete A-4/A-3.
