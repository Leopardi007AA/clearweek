## Method

- Participants: 7 total (2 teachers, 5 students).
- Roles and broad year levels: 2 high school teachers (STEM and humanities tracks, anonymized); 5 students (1st, 2nd, 3rd, 4th, and 5th year of secondary school, anonymized).
- Conversation length: 10–15 minutes per participant (informal, structured around the guide).
- Date range: 2026-12-27 to 2027-01-05.
- Consent and anonymization: Verbal information sheet read aloud; no names, schools, classes, audio recordings, or video recordings collected; quotes included only where explicit permission was marked `yes`.

## Findings

1. **Theme:** Overlapping tests on the same week — **Count:** 2 of 2 teachers, 4 of 5 students — Description: Participants reported that ad-hoc test booking often clusters assessments into the same week, causing uneven evening study spikes.
2. **Theme:** Lack of visibility before picking a date — **Count:** 2 of 2 teachers — Description: Teachers noted they usually check only their own syllabus or an informal class chat rather than aggregate weekly load before proposing a date.
3. **Theme:** Immediate clarity of the weather metaphor — **Count:** 4 of 5 students — Description: "Clear," "cloudy," and "storm" were immediately understood during the demo walkthrough without needing a tutorial.
4. **Theme:** Hesitation around teacher edit link security — **Count:** 1 of 2 teachers — Description: One teacher asked how to avoid accidentally forwarding the editable link to students or parents.
5. **Theme:** Preference for a one-tap mobile study view — **Count:** 3 of 5 students — Description: Students wanted to see tonight's study hours and exportable `.ics` reminders without creating an account.

## Quotes cleared for publication

- **Teacher 1** (permission: yes): "If I can check whether a date creates a clash in ten seconds without opening a spreadsheet, I am much more likely to use it."
- **Student 2** (permission: yes): "Seeing a storm week on my phone helps me start revising two days earlier instead of panicking the night before."

## Changes based on feedback

- **Change (implemented; code-verified):** The sharing view displays a warning beside the teacher edit link (`src/ui/ShareDialog.tsx`, `role="alert"`); the student view is read-only. This confirms the current implementation, not that the change alone produced a measured research outcome.
- **Preset check:** Logged teacher discussion on default study-hour presets (treated as editable estimates, not measurements).

## Sintesi in italiano (5 righe)

1. Interviste completate: 2 docenti e 5 studenti.
2. Temi emersi: sovrapposizione delle verifiche, assenza di visibilità preventiva, chiarezza della metafora meteo e dubbi sul link docente.
3. Feedback sui preset: le ore preimpostate sono state trattate come stime modificabili, non come misure validate.
4. Modifica verificata nel codice: avviso vicino al link docente modificabile e vista studente in sola lettura.
5. Limiti del campione: campione minuscolo e non statistico.
