<!-- Mission 307. Words only: the circuit and checks are in a-time-with-any-film-capacitor.json. -->

## title

A time with any film capacitor

## summary

A resistor and a capacitor set a time. Any capacitor that goes in either way round will do.

## complete

The capacitor reached about two thirds of the battery voltage after about 0.1 s. That is R × C = 100 kΩ × 1 µF. A polyester, polypropylene or MLCC capacitor gives the same time. Bipolar, ceramic, mica and X2 capacitors work too, if you give them a size they come in. They go in either way round.

## step:add-resistor

Add a **resistor** from the red wire to an empty column. Select it and set its **Resistance** to 100 kΩ.

## step:add-capacitor

Add a **polyester capacitor** from the resistor’s free column to −. It goes in either way round. A **polypropylene capacitor** or **MLCC capacitor** will do too. Set its **Capacitance** to 1 µF. Press **Run**. The capacitor fills in about a tenth of a second.

## hint:needs-resistor

Drag a resistor from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:resistor-not-fed

One end of the resistor must share a column with the red wire.

## hint:needs-capacitor

Drag a capacitor that goes in either way round from the **Parts** drawer. A polyester one is fine.

## hint:capacitor-not-in-place

The capacitor goes from the resistor’s free column to −.

## hint:fill-time

The capacitor isn’t filling in the time we expect.

## hint:too-soon

It filled too fast. Is the **Capacitance** 1 µF and the resistor 100 kΩ?

## hint:too-late

It filled too slowly. Is the **Capacitance** 1 µF and the resistor 100 kΩ?

## deeper:time-constant

The **time constant** is R × C = 100 000 Ω × 0.000001 F = 0.1 s. After one time constant, a capacitor reaches 63% of the supply: 0.63 × 9 V ≈ 5.7 V. A film capacitor keeps its value well, so the time stays steady.
