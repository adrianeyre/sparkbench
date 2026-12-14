<!-- Mission 39. Words only: the circuit and checks are in tantalum-timer.json. -->

## title

Tantalum timer

## summary

A tiny tantalum capacitor sets how fast a 555 timer blinks an LED.

## complete

Your LED blinks about once a second. The 555 fills and empties the tantalum capacitor again and again. Its size and the two resistors set the speed.

## step:add-capacitor

The 555 needs a timing capacitor. Add a **tantalum capacitor** from the 47 kΩ resistor’s end to −. Its + leg goes by the resistor.

## step:add-led

Add the **LED** from its resistor to −. Press **Run** and watch it blink.

## hint:needs-capacitor

Drag a tantalum capacitor from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:capacitor-plus

The capacitor’s + leg must share a column with the 47 kΩ resistor and the chip’s pin 6.

## hint:capacitor-minus

The capacitor’s − leg must join the − rail.

## hint:led-not-in-place

The LED goes from its resistor to −: long leg by the resistor.

## hint:keep-running

Keep the Run going for a moment.

## hint:never-on

The LED never lights. Is it the right way round?

## hint:never-off

The LED never goes off. Is the timing capacitor in place?

## deeper:blink-speed

One blink takes about 0.693 × (R1 + 2 × R2) × C = 0.693 × (10 000 + 94 000) × 0.000 01 ≈ 0.72 s. Tantalum capacitors pack a lot of capacitance into a tiny case. Like electrolytics they are polarised: put one in backwards and it can fail.
