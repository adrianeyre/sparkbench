# Mission steps are checked on topology and measurements, not exact holes

Each mission or challenge step is a data-defined check on the derived netlist, for example "an LED and a ≥100 Ω resistor are in series between + and −". It can also include measurements taken during a Run, for example "LED current between 5 and 20 mA". Steps never check which exact holes are used. Ghost hints still show one suggested placement, but any electrically correct build passes. Matching exact holes was rejected because it would fail correct circuits and teach the wrong lesson.
