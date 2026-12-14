<!-- Mission 13. Words only: the circuit and checks are in leds-in-a-row.json. -->

## title

LEDs in a row

## summary

Put two LEDs one after the other on a single path.

## complete

Two LEDs share one path, so the same current flows through each. Each LED uses about 2 V. That leaves less voltage for the resistor, so the current is smaller than with one LED.

## step:first-led

The resistor is joined to the + rail. Add an **LED** with its long leg (the anode) in the resistor’s free column. Its short leg goes in the empty column next to it.

## step:second-led

Add a second **LED**. Its long leg goes in the column of the first LED’s short leg. Its short leg goes to the black wire. Press **Run**. Both LEDs glow.

## hint:needs-led

Drag an **LED** from the **Parts** drawer.

## hint:led-not-after-resistor

The LED’s long leg must share a column with the resistor’s free leg.

## hint:needs-two-leds

Add a second LED.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:not-one-path

The LEDs must follow each other on one path: the first LED’s short leg shares a column with the second LED’s long leg. The last short leg goes to the − rail.

## hint:led-current

The current through the LEDs isn’t right yet.

## hint:leds-dark

The LEDs are dark. Check every LED has its long leg towards the + side.

## deeper:the-sums

With two red LEDs the resistor gets about 9 − 2 × 1.8 = 5.4 V, so the current is about 5.4 / 330 ≈ 16 mA. With three LEDs it would get about 3.6 V, so about 11 mA. With five there would be no voltage left to push any current at all.
