# Clearweek engine

The scheduling engine is the part of Clearweek that turns a class calendar into a simple, explainable weather forecast. It is made of pure TypeScript functions: the same input always produces the same output. It does not use a network, a database, or an AI model.

## The model in four sentences

1. Every test needs a number of study hours, spread evenly over the requested number of days before the test.
2. The engine adds those study hours day by day to calculate the daily load.
3. A calendar score is the sum of every daily load squared, plus 8 for every pair of tests on the same date.
4. A lower score means a calmer calendar; squaring makes one very difficult day cost more than several moderate days.

## Exported functions

All dates are `YYYY-MM-DD` strings and all date arithmetic uses UTC midnight. This avoids daylight-saving-time surprises.

| Function | What it does | Small example |
| --- | --- | --- |
| `addDays(date, n)` | Adds calendar days to a date. | `addDays("2027-01-31", 1)` returns `"2027-02-01"`. |
| `weekday(date)` | Returns the UTC weekday, where Sunday is 0 and Saturday is 6. | `weekday("2027-01-25")` returns `1` because it is Monday. |
| `mondayOf(date)` | Returns the Monday of the date's week. | `mondayOf("2027-01-27")` returns `"2027-01-25"`. |
| `isSchoolDay(date, calendar)` | Checks that a date is not a weekend or listed holiday. | `isSchoolDay("2027-01-23", calendar)` is `false` because it is Saturday. |
| `dailyLoad(list)` | Calculates the study hours landing on each preparation day. | A 6-hour test with `spread: 3` contributes `2` hours to each of the three previous days. |
| `score(list)` | Calculates the complete calendar score. | Two tests on one date add one clash penalty: `8` points, before daily-load squares. |
| `candidates(wanted, calendar)` | Lists valid school dates within 14 days before or after the wanted date, respecting notice days. | With wanted date `2027-01-27`, candidates cannot be more than 14 days away. |
| `evaluate(others, test, date)` | Measures a test placed on one date: total score, other tests on that date, and its preparation peak. | If one other test is already on `2027-01-27`, `sameDay` is `1`. |
| `light(fact)` | Converts a placement fact to a traffic light. | `sameDay: 1` makes the result `"red"`; `peak: 2.5` makes it `"amber"`. |
| `suggest(others, test, calendar, n)` | Returns the best alternative dates, excluding the wanted date. Ties use distance and then date order. | `suggest(..., 3)` returns at most three alternatives. |
| `optimize(list, calendar)` | Repeatedly applies the single move that lowers the score most, until no move helps. | The demo calendar changes from score `74` to `25.33` in three moves. |
| `weekForecast(list, monday)` | Classifies a seven-day week as `clear`, `cloudy`, or `storm`. | A week with a 4-hour preparation day is `"storm"`. |
| `calmDays(list, calendar, from, to)` | Counts school days with at most one test and load below 2.5 hours. | A school day with load `2.49` is calm; `2.5` is not. |
| `clashDays(list)` | Lists dates containing at least two tests. | Two tests on `2027-01-27` produce `["2027-01-27"]`. |

The constants are deliberately kept in one place: `MAX_SHIFT_DAYS = 14`, `CLASH_PENALTY = 8`, `CLOUDY_AT = 2.5`, and `STORM_AT = 4`.

## Worked demo: class 3B

The input is `content/demo-class.json`. It is a fictional class. Run the commands in the reproduction section to calculate every number below.

The tests are:

- Math on 2027-01-27: 6 hours over 4 days, so 1.50 hours per day.
- History on 2027-01-27: 4 hours over 3 days, so 1.33 hours per day.
- English on 2027-01-28: 3 hours over 3 days, so 1.00 hour per day.
- Science on 2027-01-29: 4 hours over 4 days, so 1.00 hour per day.
- Italian on 2027-02-03: 4 hours over 4 days, so 1.00 hour per day; this test is locked.

The engine's daily-load table includes the following peak rows before optimization:

| Day | Contributing tests | Load | Square |
| --- | --- | ---: | ---: |
| 2027-01-23 | Math | 1.50 | 2.25 |
| 2027-01-24 | Math + History | 2.83 | 8.03 |
| 2027-01-25 | Math + History + English + Science | 4.83 | 23.36 |
| 2027-01-26 | Math + History + English + Science | 4.83 | 23.36 |

The sum of all daily-load squares is `66.00`. Math and History are both scheduled on 2027-01-27, so there is one pair and one clash penalty of `+8`. The total score is therefore `74` (`66.00 + 8`).

`optimize` then finds three greedy moves while keeping Italian locked:

- Math: 2027-01-27 → 2027-01-18
- English: 2027-01-28 → 2027-01-21
- History: 2027-01-27 → 2027-01-25

The optimized score is `25.33`, so the result is `74 → 25.33` with `3` moves. The optimizer never moves a locked test and never places a test more than 14 days from its original date.

## Why optimization is deterministic

For each step, the engine checks the same candidates in the same order and chooses the move with the lowest resulting score. Candidate dates are generated from the original date, and ties are resolved by the stable loop order. It stops when no candidate lowers the score. This makes repeated runs with the same input identical.

The search is intentionally limited: it is greedy, not a guaranteed global optimum. It never moves locked tests, never goes beyond `MAX_SHIFT_DAYS` (14 days) from the original date, skips weekends and holidays, and respects the calendar's notice period. The study spread counts calendar days, not only school days. The engine also does not know about homework from other subjects or other real-world timetable constraints.

## How to reproduce every number

From the repository root:

```bash
npm install
npm test
npm run typecheck
npm run simulate
```

`npm test` runs the engine, local data API, i18n, and SQL-schema tests. `npm run simulate` runs the reproducible simulation with seed 42 and prints the three scenario tables. The demo score and optimized result can also be checked directly by importing the functions from `src/engine/engine.ts` and using `content/demo-class.json`.
