# Clearweek — video demo script

**Draft duration:** about 75–90 seconds at a measured pace. Record the final build, add readable subtitles, and upload to YouTube on 15–16 January as planned. Replace bracketed production notes; do not narrate unverified backend or testing claims.

## Narration and shots

**0:00–0:08 — Opening / title card**  
**On screen:** Clearweek title over the live landing page.  
**Voiceover:** “Clearweek is a weather forecast for your school week: a clearer view of assessment workload before the calendar gets crowded.”

**0:08–0:22 — Demo calendar**  
**On screen:** Open the fictional demo at `clearweek-tan.vercel.app/#/demo`. Show the calendar and workload forecast.  
**Voiceover:** “The demo shows how upcoming assessments translate into estimated study hours across the days students use to prepare. The forecast helps make busy days visible at a glance.”

**0:22–0:38 — Teacher workflow**  
**On screen:** Show the teacher calendar, then the assessment form and the schedule suggestion. Use fictional sample data only.  
**Voiceover:** “Teachers can plan assessments, adjust dates and preparation estimates, and use Fix my month to explore a less crowded schedule. The suggestion is a deterministic, greedy optimization—not a guarantee of the globally best calendar.”

**0:38–0:51 — Student view**  
**On screen:** Switch to the read-only student experience and show the 14-day plan. Do not expose real class codes or personal information.  
**Voiceover:** “Students get a read-only view and a two-week study plan. Separate teacher and student links support different permissions without requiring personal accounts.”

**0:51–1:06 — Product details**  
**On screen:** Briefly show language and theme controls, then the app's privacy/limitations information.  
**Voiceover:** “Clearweek supports Italian and English, with light and dark themes. Study hours are estimates, and the app is designed to avoid collecting personal accounts or student profiles.”

**1:06–1:20 — Implementation and close**  
**On screen:** Show a clean final screen with project title and URLs.  
**Voiceover:** “Built with React and TypeScript, Clearweek combines a tested scheduling engine with local storage and an optional Supabase integration. Try the demo at clearweek-tan.vercel.app.”

## Production checklist

- [ ] Re-record against the exact final deployed version and remove any feature that does not work in that build.
- [ ] Use fictional data only. Hide browser bookmarks/tabs, real class codes, names, emails, notifications, and unrelated windows.
- [ ] Capture a clear mobile-width shot only after testing the layout on a real or accurately emulated viewport.
- [ ] Add synchronized subtitles; proofread English and any additional language tracks.
- [ ] Use only music/media the team is licensed to publish; include credits if required.
- [ ] Export and review the entire video with sound and subtitles before upload.
- [ ] Upload to YouTube and paste the final URL into `docs/devpost/README.md`.
- [ ] Confirm the final duration and any hackathon-specific video requirements with A; those requirements were not supplied with this draft.
