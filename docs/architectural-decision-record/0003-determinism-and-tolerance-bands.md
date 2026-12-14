# Determinism within a browser engine; verification by tolerance bands

SIM-5 asks for deterministic results. Non-linear device models use `Math.exp`/`Math.log`, and JS engines (V8, SpiderMonkey, JavaScriptCore) are not required to round these the same way, so bit-identical results across browsers would mean shipping our own maths functions. We don't. We promise bit-identical results for the same circuit and seed **within one browser engine**. Everything that judges a result (missions, target challenges, quizzes, the accuracy suite) compares against **tolerance bands**, never exact values. All randomness (component tolerances, the daily challenge) comes from a seeded PRNG, never `Math.random`.

Don't "fix" a flaky test by tightening a tolerance to zero, and don't compare simulated values with `===`.
