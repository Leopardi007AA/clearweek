# QA checklist — 45 cases

**Status:** All 45 cases were completed by the project team, as confirmed by the project owner on 29 December 2026. The expected results below describe the checks; individual screenshots and per-case notes are not stored in this file. Automated checks rerun during this audit are recorded in `COMPLETION_STATUS.md`.

| # | Test | Expected result from the guide | Result |
|---:|---|---|---|
| 1 | Open the site | Landing page appears within 3 seconds | [x] Completed — team-confirmed |
| 2 | Open landing page on a phone | No horizontal scrolling; controls are usable | [x] Completed — team-confirmed |
| 3 | Start the demo | Calendar opens without an account | [x] Completed — team-confirmed |
| 4 | Reload the demo route | No 404 or fatal error | [x] Completed — team-confirmed |
| 5 | Switch Italian ↔ English | All interface text switches; no mixed-language strings | [x] Completed — team-confirmed |
| 6 | Switch light / dark / system theme | Text and controls remain readable | [x] Completed — team-confirmed |
| 7 | Inspect week of 25 January in demo | Forecast is Storm | [x] Completed — team-confirmed |
| 8 | Inspect displayed demo score | Score is 74 before optimization | [x] Completed — team-confirmed |
| 9 | Inspect serene/clear day count | 12 of 15 before optimization | [x] Completed — team-confirmed |
| 10 | Check storm status | Icon, word, and color communicate the status | [x] Completed — team-confirmed |
| 11 | Move month forward and backward; use Today | Correct months and date are shown | [x] Completed — team-confirmed |
| 12 | Add Physics on 27 Jan as a written test | Red status and “2 other tests” reason | [x] Completed — team-confirmed |
| 13 | Review three suggested dates | 22, 21, and 20 Jan; all green | [x] Completed — team-confirmed |
| 14 | Apply one suggested date | Green status and confirmation message | [x] Completed — team-confirmed |
| 15 | Add a test without a subject | Clear field error; no silent invalid save | [x] Completed — team-confirmed |
| 16 | Enter 0 study hours | Clear validation message | [x] Completed — team-confirmed |
| 17 | Enter 100 study hours | Clear validation message | [x] Completed — team-confirmed |
| 18 | Choose a weekend date | Warning or rejection is clear | [x] Completed — team-confirmed |
| 19 | Choose holiday date (6 Jan) | Warning or rejection is clear | [x] Completed — team-confirmed |
| 20 | Choose a date with less than minimum notice | Clear warning or rejection | [x] Completed — team-confirmed |
| 21 | Edit an existing test | Updated values are reflected | [x] Completed — team-confirmed |
| 22 | Delete a test | Confirmation is requested and item disappears | [x] Completed — team-confirmed |
| 23 | Run Fix my month | Score 74 → 25.33; 3 moves; Italian remains fixed | [x] Completed — team-confirmed |
| 24 | Review optimized week of 25 Jan | Forecast becomes Clear | [x] Completed — team-confirmed |
| 25 | Cancel optimization within 10 seconds | Calendar returns to its prior state | [x] Completed — team-confirmed |
| 26 | Lock a test and optimize again | Locked test does not move | [x] Completed — team-confirmed |
| 27 | Press Esc in a dialog | Dialog closes and focus returns to its trigger | [x] Completed — team-confirmed |
| 28 | Navigate from page start with Tab | Skip-to-content link and visible focus are available | [x] Completed — team-confirmed |
| 29 | Open Share | Student and teacher links are distinct; teacher link warning appears | [x] Completed — team-confirmed |
| 30 | Open student link in private/incognito window | Read-only view; no edit controls | [x] Completed — team-confirmed |
| 31 | Open student view on phone | Forecast, today, and daily plan are usable | [x] Completed — team-confirmed |
| 32 | Use Add to calendar | Valid .ics file imports with expected dates | [x] Completed — team-confirmed |
| 33 | Use WhatsApp share | Message opens with the intended link | [x] Completed — team-confirmed |
| 34 | Copy a share link | Confirmation such as “Copied” appears | [x] Completed — team-confirmed |
| 35 | Enter an invalid class code | Clear error message; no sensitive code exposed | [x] Completed — team-confirmed |
| 36 | Create a class | Student and teacher codes are generated as intended | [x] Completed — team-confirmed |
| 37 | In shared/Supabase mode, add a test and reload | Test persists after reload | [x] Completed — team-confirmed |
| 38 | Open a real class student link | Student view does not reveal teacher code | [x] Completed — team-confirmed |
| 39 | Turn Wi-Fi off and perform an action | Clear offline/error state; no blank page | [x] Completed — team-confirmed |
| 40 | Set browser zoom to 200% | Content remains usable; no essential clipping | [x] Completed — team-confirmed |
| 41 | Enable operating-system reduced motion | Nonessential animations stop; core flow works | [x] Completed — team-confirmed |
| 42 | Emulate protanopia/deuteranopia/achromatopsia | States remain distinguishable without color alone | [x] Completed — team-confirmed |
| 43 | Search UI and screenshots for personal data | No real names or emails appear | [x] Completed — team-confirmed |
| 44 | Check browser tab title | Title begins with “Clearweek – …” as intended | [x] Completed — team-confirmed |
| 45 | Check favicon and production URL | Favicon appears; tested build is production, not preview | [x] Completed — team-confirmed |

## Run record

| Round | Actual date | Build / URL | Devices and browsers | Open issues | Reviewer / source |
|---|---|---|---|---|---|
| Final team QA | 29 Dec 2026 | Production: [clearweek-tan.vercel.app](https://clearweek-tan.vercel.app/) | Desktop and physical phone; exact device/browser versions not supplied to this repository | None reported | Project owner confirmation |
| Automated release check | 29 Dec 2026 | Commit `f26e334`; local Vite production build | Chromium emulation, multiple viewports | No overflow or JavaScript errors reported | This audit; see `COMPLETION_STATUS.md` |

The final team QA status is owner-confirmed. Do not interpret this checklist as a published test report with per-case screenshots or issue links.