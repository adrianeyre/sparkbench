<!-- Mission 16. Words only: the circuit and checks are in pocket-torch.json. -->

## title

Pocket torch

## summary

Build a tiny torch from a coin cell, an LED and a push button.

## complete

Your torch shines while you press the button. A coin cell gives 3 V, so a small 47 Ω resistor is enough. The cell itself also holds the current back a little.

## step:add-resistor

The LED’s short leg is joined to the − rail. Add a **resistor** with one leg in the LED’s long-leg column. Set its **Resistance** to 47 Ω.

## step:add-button

Add a **Push button** from the red wire to the resistor’s free leg. Press **Run**, then hold **Press and hold**. The torch lights.

## hint:needs-resistor

Drag a resistor from the **Parts** drawer.

## hint:resistor-not-to-led

One leg of the resistor must share a column with the LED’s long leg.

## hint:needs-button

Drag a **Push button** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:torch-loop

The loop must go + rail, button, resistor, LED, − rail.

## hint:torch-current

The torch’s current isn’t right yet.

## hint:torch-off

The torch is dark. Hold the button down with **Press and hold** while it runs.

## deeper:internal-resistance

Every battery has a little resistance inside it. A CR2032 coin cell has quite a lot, often 10 Ω or more, so it can’t push a big current. That is why cheap key-ring torches often have no resistor at all.
