# User guide — Clearweek (planned flow)

> **Status:** Draft, not a guide to a released app.
>
> The repository revision reviewed on 26 December 2026 contains the scheduling engine, data adapters, database schema, tests, demo data, and localization strings.
>
> It does not contain a user interface or a deployed app URL.
>
> The steps below describe the intended flow in the project guide and localization files.
>
> Confirm every button label and step against the finished interface before release.

## For teachers

1. Start from the landing page. The intended demo action is **Try the demo class**.
2. The demo data are fictional and should not contain real student information.
3. To create a class, use **Create a class** and enter a class label.
4. Do not use a person's name or other identifying information as the class label.
5. Share the student code only with people who should read the class schedule.
6. Keep the teacher code private. In the Supabase design, it grants edit access.
7. To open an existing class, use **Join with a code** and **Open class**.
8. A student code is intended for read-only access; a teacher code is intended for editing.
9. Add an assessment using **Add a test**, if the final interface provides that control.
10. Enter a subject, date, study-hour estimate, and number of preparation days.
11. The engine spreads study hours evenly over the requested preparation days.
12. It then calculates the daily study load and a score for the schedule.
13. Review the forecast and traffic light for a proposed assessment date.
14. The forecast labels in the localization files are **Clear**, **Cloudy**, and **Storm**.
15. Review up to three suggested dates and their score explanations.
16. Suggestions are outputs of the scheduling model, not guarantees that a date suits the class.
17. Use **Fix my month** only after reviewing the proposed moves.
18. The optimizer is greedy and is not guaranteed to find a global optimum.
19. In the intended product, apply moves only after checking that locked assessments remain fixed.

## For students

1. Open the student code or read-only link shared by the teacher.
2. Review the weekly forecast, if the final interface makes this view available.
3. Review the day-by-day study plan, if it is present in the final interface.
4. Study-hour values are estimates derived from teacher-entered inputs.
5. They are not a prediction of the time a particular student will need.
6. Use **Add to my calendar** only if the finished interface provides that control.
7. The team must verify the calendar export before describing it as available.
8. Share the class link only with people who should see the class schedule.

## Before using real class information

The repository does not yet contain the interface, so none of these user steps has been tested in a running app.

The data layer has a local-storage implementation and an optional Supabase implementation.

Read `PRIVACY.md` and `LIMITATIONS.md` before entering real class information.

Use fictional class labels and subjects in screenshots and demos.

Do not enter students' names, emails, grades, or sensitive details.

The team should replace this draft with steps verified against the deployed product.