# Lesson Maths uses templates evaluated against the Lesson's own Circuit

A Lesson's Maths section (#96) can contain `{{ expression }}` or `{{ expression : unit }}`. An expression combines numbers and quantities with `+ − × /` and brackets. A quantity is either a Setting (`resistor.resistance`) or a live value from the Lesson's Run (`V(resistor)`, `I(led)`, `P(resistor)`). Live values are worked out exactly as Explain mode does, so the Maths tab and Explain mode always agree. Values are shown to three significant figures with an SI prefix. Inside a `$$ … $$` line a value becomes a MathML number and unit, read as one by screen readers.

Templates refer to Components by id and Settings by name, so they keep working when a translator rewrites the prose around them. `pnpm content:check` checks that every template parses and names a Component and number Setting that exist in the Lesson's Circuit. A unit test runs every Lesson's Circuit and checks that each template gets a value.

Without a Run, values from Settings are still filled in, and live values show `?` with a note to press Run. The template code (`src/learning/markdown/templates.ts`) is pure. The Lesson view supplies Settings and live values through a small context, so the learning layer never imports the solver at runtime.
