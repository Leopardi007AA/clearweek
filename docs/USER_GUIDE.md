# Clearweek user guide

Clearweek is a web app for viewing and planning a class assessment calendar. The live app is at [clearweek-tan.vercel.app](https://clearweek-tan.vercel.app/); the interactive demo is at [clearweek-tan.vercel.app/#/demo](https://clearweek-tan.vercel.app/#/demo).

## Try the demo

1. Open the demo from the landing page or use the direct demo link.
2. The sample class is fictional. Changes in demo mode are not saved.
3. Review the monthly calendar, weekly forecast, and estimated study load.
4. Switch language or theme in Settings on mobile. On desktop, the language and theme controls appear directly in the header.

## For teachers

1. Choose **Create a class** and enter a fictional class label. Do not use a person's name or other identifying information.
2. Keep the teacher access link private. It allows changes to the class calendar.
3. Share the student link only with people who should view the schedule. It is read-only.
4. Add an assessment with a subject, date, estimated study hours, and preparation-day spread.
5. Review the forecast and traffic-light explanation for the proposed date. Clearweek can suggest up to three alternatives.
6. Use **Fix my month** to review a proposed schedule with less concentrated workload. Locked assessments do not move; the optimizer is greedy and does not guarantee a global optimum.
7. Review the changes before keeping them. The engine limits candidate dates to 14 days from an assessment's original date and skips weekends and listed holidays.

## For students

1. Open the read-only student link shared by the teacher.
2. Review the forecast and the day-by-day study plan for the next 14 days.
3. Study-hour figures are estimates based on teacher-entered values; they do not predict an individual's personal study time.
4. Use the calendar export or sharing control if available in the class view. Do not share the teacher link.

## Data and privacy

Clearweek does not require personal accounts. Local mode stores class data in the current browser and does not synchronize between devices. Cross-device class sharing uses the optional Supabase configuration. Do not enter names, emails, grades, or sensitive details in class labels or assessment subjects. Read `PRIVACY.md` and `LIMITATIONS.md` before using real class information.

## Supported behavior and limits

Study-hour estimates are spread over calendar days before an assessment. Forecast thresholds are fixed model rules, not a measurement of how students feel. The optimizer uses deterministic greedy moves, respects locked tests, and may not find the globally best schedule. It does not account for all real-world constraints such as other subjects' homework, teacher availability, rooms, or school rules.