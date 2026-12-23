# Simulated results

The simulation creates 500 fictional classes using seed 42. Each class has eight tests. Test dates are chosen independently at random over a school calendar, then Clearweek applies the deterministic `optimize` function. The comparison is between the original calendar and the optimized calendar.

These numbers are simulated, not measured in real schools.

## Reproduction output

The following is the unchanged output of `npm run simulate`:

```text
> clearweek-kit@1.0.0 simulate
> tsx scripts/simulate.ts


=== Normal month: 8 tests in 20 school days, 500 classes, seed 42 ===
days with 2+ tests per class : 1.15 -> 0.00
classes with at least 1 clash : 399/500; of those, fully fixed: 399
calm days per class           : 16.2 -> 19.1 of 20
heaviest study day (hours)    : 4.23 -> 2.44
mean load score               : 88.3 -> 46.9  (47% lower)
tests moved per class         : 3.6

=== End-of-term crunch: 8 tests in 10 school days, 500 classes, seed 42 ===
days with 2+ tests per class : 1.89 -> 0.00
classes with at least 1 clash : 490/500; of those, fully fixed: 490
calm days per class           : 5.2 -> 9.4 of 10
heaviest study day (hours)    : 5.54 -> 2.50
mean load score               : 130.5 -> 48.6  (63% lower)
tests moved per class         : 5.4

=== Normal month, 30% locked: 8 tests in 20 school days, 500 classes, seed 42 ===
(30% of the tests are locked: their date cannot move)
days with 2+ tests per class : 1.15 -> 0.12
classes with at least 1 clash : 399/500; of those, fully fixed: 339
calm days per class           : 16.2 -> 18.8 of 20
heaviest study day (hours)    : 4.23 -> 2.64
mean load score               : 88.3 -> 50.8  (42% lower)
tests moved per class         : 3.2
```

## Scenario summary

| Scenario | Mean load score before → after | Reduction | Tests moved per class |
| --- | ---: | ---: | ---: |
| Normal month (20 school days) | 88.3 → 46.9 | 47% | 3.6 |
| End-of-term crunch (10 school days) | 130.5 → 48.6 | 63% | 5.4 |
| Normal month with 30% locked | 88.3 → 50.8 | 42% | 3.2 |

The chart in [`docs/img/results.png`](img/results.png) shows the mean load score before and after optimization. Red is the original schedule; green is the optimized schedule. The labels show the percentage reduction printed by the simulation.

## What this does NOT prove

This is a model, not a measurement of real schools. The classes are fictional, and the random dates are not observations of students or teachers. The optimizer is greedy: it finds a good sequence of moves, not a guaranteed global optimum. It may move tests by up to 14 days, while real school timetables have more constraints, including teacher availability, rooms, other subjects' homework, trips, and institutional rules.

These numbers are simulated, not measured in real schools.

## How to reproduce

From the repository root:

```bash
npm install
npm run simulate
```

The simulation uses seed 42 and takes about 15 seconds on the target setup. The chart is generated from code with:

```bash
npx tsx scripts/plot.ts
```
