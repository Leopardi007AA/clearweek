# QA checklist — 45 cases

**Status:** Not executed. This is a test plan, not evidence that the app passed. Run on the actual deployed site, record date, device/browser, locale, theme, result, and issue URL. The expected outcomes below are based on the team guide and must be adjusted if the implemented product differs.

| # | Test | Expected result from the guide | Result / evidence |
|---:|---|---|---|
| 1 | Open the site | Landing page appears within 3 seconds | ☐ Not run |
| 2 | Open landing page on a phone | No horizontal scrolling; controls are usable | ☐ Not run |
| 3 | Start the demo | Calendar opens without an account | ☐ Not run |
| 4 | Reload the demo route | No 404 or fatal error | ☐ Not run |
| 5 | Switch Italian ↔ English | All interface text switches; no mixed-language strings | ☐ Not run |
| 6 | Switch light / dark / system theme | Text and controls remain readable | ☐ Not run |
| 7 | Inspect week of 25 January in demo | Forecast is Storm | ☐ Not run |
| 8 | Inspect displayed demo score | Score is 74 before optimization | ☐ Not run |
| 9 | Inspect serene/clear day count | 12 of 15 before optimization | ☐ Not run |
| 10 | Check storm status | Icon, word, and color communicate the status | ☐ Not run |
| 11 | Move month forward and backward; use Today | Correct months and date are shown | ☐ Not run |
| 12 | Add Physics on 27 Jan as a written test | Red status and “2 other tests” reason | ☐ Not run |
| 13 | Review three suggested dates | 22, 21, and 20 Jan; all green | ☐ Not run |
| 14 | Apply one suggested date | Green status and confirmation message | ☐ Not run |
| 15 | Add a test without a subject | Clear field error; no silent invalid save | ☐ Not run |
| 16 | Enter 0 study hours | Clear validation message | ☐ Not run |
| 17 | Enter 100 study hours | Clear validation message | ☐ Not run |
| 18 | Choose a weekend date | Warning or rejection is clear | ☐ Not run |
| 19 | Choose holiday date (6 Jan) | Warning or rejection is clear | ☐ Not run |
| 20 | Choose a date with less than minimum notice | Clear warning or rejection | ☐ Not run |
| 21 | Edit an existing test | Updated values are reflected | ☐ Not run |
| 22 | Delete a test | Confirmation is requested and item disappears | ☐ Not run |
| 23 | Run Fix my month | Score 74 → 25.33; 3 moves; Italian remains fixed | ☐ Not run |
| 24 | Review optimized week of 25 Jan | Forecast becomes Clear | ☐ Not run |
| 25 | Cancel optimization within 10 seconds | Calendar returns to its prior state | ☐ Not run |
| 26 | Lock a test and optimize again | Locked test does not move | ☐ Not run |
| 27 | Press Esc in a dialog | Dialog closes and focus returns to its trigger | ☐ Not run |
| 28 | Navigate from page start with Tab | Skip-to-content link and visible focus are available | ☐ Not run |
| 29 | Open Share | Student and teacher links are distinct; teacher link warning appears | ☐ Not run |
| 30 | Open student link in private/incognito window | Read-only view; no edit controls | ☐ Not run |
| 31 | Open student view on phone | Forecast, today, and daily plan are usable | ☐ Not run |
| 32 | Use Add to calendar | Valid .ics file imports with expected dates | ☐ Not run |
| 33 | Use WhatsApp share | Message opens with the intended link | ☐ Not run |
| 34 | Copy a share link | Confirmation such as “Copied” appears | ☐ Not run |
| 35 | Enter an invalid class code | Clear error message; no sensitive code exposed | ☐ Not run |
| 36 | Create a class | Student and teacher codes are generated as intended | ☐ Not run |
| 37 | In shared/Supabase mode, add a test and reload | Test persists after reload | ☐ Not run |
| 38 | Open a real class student link | Student view does not reveal teacher code | ☐ Not run |
| 39 | Turn Wi-Fi off and perform an action | Clear offline/error state; no blank page | ☐ Not run |
| 40 | Set browser zoom to 200% | Content remains usable; no essential clipping | ☐ Not run |
| 41 | Enable operating-system reduced motion | Nonessential animations stop; core flow works | ☐ Not run |
| 42 | Emulate protanopia/deuteranopia/achromatopsia | States remain distinguishable without color alone | ☐ Not run |
| 43 | Search UI and screenshots for personal data | No real names or emails appear | ☐ Not run |
| 44 | Check browser tab title | Title begins with “Clearweek – …” as intended | ☐ Not run |
| 45 | Check favicon and production URL | Favicon appears; tested build is production, not preview | ☐ Not run |

## Run record

| Round | Planned date | Actual date | Build / URL | Devices and browsers | Open issues | Reviewer |
|---|---|---|---|---|---|---|
| Base | 11 Jan 2027 | Not run |  |  |  |  |
| Complete | 14 Jan 2027 | Not run |  |  |  |  |
| Production final | 16 Jan 2027 | Not run |  |  |  |  |

For each defect, open a GitHub issue with reproduction steps, actual/expected behavior, severity, screenshot when possible, and likely owner. Re-test after the fix. Do not mark blockers closed until verified.
