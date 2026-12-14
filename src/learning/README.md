# learning

The learning layer: lessons, missions, quizzes, challenges and progress tracking. Content is per-language Markdown plus language-neutral JSON ([ADR-0018](../../docs/architectural-decision-record/0018-paraglide-and-content-format.md)). Missions are validated by topology and measurement ([ADR-0017](../../docs/architectural-decision-record/0017-mission-validation-by-topology-and-measurement.md)).

## Layout

- `content/`: content types, valibot schemas, the validator (`validateContent`, run by `pnpm content:check` and in CI), the Markdown section parser with English fallback, and the lazy loader. Each item lives in `content/<kind>/<id>/` as `<id>.json` (ids, Circuits and Checks only) and `<lang>.md` (every word, in `## key` sections). A build-time index (`virtual:sparkbench-content`) lists items with their titles; the full item loads only when it is opened.
- `mission/`: `MissionSession`, the Step state machine. It re-checks on model change events, on new Run samples, and when the Run's damage changes or it is Reset, never by polling. A Step can check for damage in the current Run (`damaged`, [ADR-0026](../../docs/architectural-decision-record/0026-steps-can-check-run-damage.md)). `planDoStep` turns a Step's Ghost hint into one `buildStep` command for "Do this Step" (#188), or nothing when the Circuit already meets the Step.
- `progress/`: the versioned progress record (with migrations), unlock rules, badges and per-topic counters, and its IndexedDB storage.
- `quiz/`: find-the-part scoring; the resistor colour-band encoder, decoder, value parser and seeded question generator; spot-the-fault rounds and fault repairs (`applyFix`); and predict-the-output rounds, the unit-aware value parser (`parseQuantity`: "4.5 V", "20mA") and tolerance bands.
- `challenges/`: the daily challenge, picked from a seeded, shuffled deck by the date, and its streak ([ADR-0035](../../docs/architectural-decision-record/0035-daily-challenge-from-a-dated-deck.md)).
- `diagnostics/`: "Why isn't it working?" rules over a Circuit and its last Run ([ADR-0037](../../docs/architectural-decision-record/0037-diagnostics-and-bench-aids-are-advice-not-edits.md)).
- `markdown/`: a small, escaping Markdown renderer with MathML for `$…$` and `$$…$$` maths.

This folder may import `model` and types from `sim`; the UI for it lives in `src/ui/learning` and `src/ui/tour`.

## Adding content

1. Create `content/<kind>/<id>/<id>.json` and `content/<kind>/<id>/en.md`.
2. Run `pnpm content:check`. It names the file and the missing or unknown section.
3. Other languages add `<lang>.md`; missing sections fall back to English.
4. Run `pnpm readability` to check the reading level. Main text should be at Flesch-Kincaid grade 7 or below (reading age about 12); the unit tests enforce it.

What each kind's Markdown needs:

- **Missions**: `title`, `summary`, `complete`, a `step:<id>` per Step, a `hint:<reason>` per reason its checks can report, and `deeper:<id>` for each id in `deeper`. A Step with no Ghost (pressing Run, flipping a switch) needs a written `tip:<id>`, shown by the Hint button ([ADR-0026](../../docs/architectural-decision-record/0026-steps-can-check-run-damage.md)).
- **Lessons**: `title`, `summary`, `overview`, `components`, `circuit`, `maths` and `deeper:<id>`. In the JSON, `related` links Missions and Quizzes on the same topic, and `expectFault: true` marks a Lesson whose Circuit is meant to raise a Fault (it is the point of the Lesson). Every other Lesson's Circuit must Run without one; the unit and end-to-end tests check both.
- **Quizzes**: `title` and `summary`. A spot-the-fault Quiz needs `question:<id>`, `hint:<id>` and `explain:<id>` for each question; its JSON gives each question's Circuit, its `answer` (the faulty Component or Wire) and a `fix`, which a unit test applies to prove the fault is real. A predict-the-output Quiz needs `question:<id>` and `explain:<id>` (the worked answer); its JSON stores no answers, only what to measure and a `tolerance` band, and the Run measures the real value.
- **Templates**: `title`, `summary` and `run` (what to try once it is running). The JSON holds the Circuit in the save format, `{ format, version, circuit }`, and `order` sets its place in the Sandbox's Template picker ([ADR-0045](../../docs/architectural-decision-record/0045-templates-are-content-items-holding-a-saved-circuit.md)). Every Template must Run without a Fault; the unit and end-to-end tests check it.

Maths goes on its own line between `$$ … $$` (there is no inline maths). It supports numbers, names with an optional `_sub` (Latin or Greek letters), `= + − × / ^ ≈` and brackets; a unit test checks every equation renders.

Maths can show live values from the Lesson's own Circuit ([ADR-0037](../../docs/architectural-decision-record/0037-live-values-in-lesson-maths.md)): `{{ resistor.resistance }}` is a Setting, and `{{ V(resistor) }}`, `{{ I(led) }}` and `{{ P(resistor) }}` are live values from the Run, as Explain mode shows them. You can combine them with `+ − × /` and brackets, naming the unit after a colon: `{{ V(resistor) / resistor.resistance : A }}`. Without a unit the result is a plain number. Templates work in prose and in `$$ … $$` lines. `pnpm content:check` reports a template that names a missing Component or Setting.
