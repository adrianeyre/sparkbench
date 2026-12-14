<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **TDS sensor** measures total dissolved solids: how much salt, minerals and other stuff is dissolved in water, in parts per million (ppm). Tap water is often 100–300 ppm, rainwater close to 0.

A two-pin probe goes in the water and its cable plugs into a small board with three Pins: A (the signal), + (3.3–5.5 V) and −. A goes from 0 V up to about 2.3 V for 0 to 1000 ppm, along the board's cubic curve: ppm = (133.42 V³ − 255.86 V² + 857.39 V) × 0.5. Warm water conducts better, so the reading rises about 2 % for each °C above 25 °C; a Program corrects it by dividing the voltage by 1 + 0.02 × (temperature − 25).

Set the **Dissolved solids (TDS)** and the water's **Temperature** during a Run.
