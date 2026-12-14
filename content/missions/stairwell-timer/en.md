<!-- Mission 36. Words only: the circuit and checks are in stairwell-timer.json. -->

## title

Stairwell timer

## summary

Tap a button and a light stays on for a while, like a stairwell timer.

## complete

A quick tap filled the capacitor at once. Then it drained slowly into the transistor’s base, which kept the LED lit after you let go.

## step:add-capacitor

Add a **capacitor** from the button to −. Its + leg goes by the button, its stripe to −.

## step:add-led

Add the **LED** from its resistor to the transistor’s collector. Press **Run**. Tap the button with **Press and hold**, then let go. The LED stays lit after you let go.

## hint:needs-capacitor

Drag a capacitor from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:capacitor-plus

The capacitor’s + leg must share a column with the button’s free leg.

## hint:capacitor-minus

The capacitor’s − leg (by the stripe) must join the − rail.

## hint:led-not-in-place

The LED goes from its resistor to the transistor’s collector: long leg by the resistor.

## hint:still-pressed

The button is still held down. Let go of it and watch the LED.

## hint:led-dark

The LED went out. Tap the button again, then let go. Is the LED the right way round?

## deeper:how-long-it-stays

The base draws about (9 − 0.7) / 47 000 ≈ 0.18 mA. That empties a 100 µF capacitor by about 1.8 V each second. The LED stays lit for a few seconds. Use a bigger capacitor or base resistor for a longer light.
