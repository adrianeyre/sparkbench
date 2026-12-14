<!-- Mission 71. Words only: the circuit and checks are in one-shot-light.json. -->

## title

One-shot light

## summary

Tap a button once and a 555 timer keeps an LED lit for a few seconds.

## complete

Your one-shot timer works. One short tap starts it. The 555 keeps the LED on while the capacitor fills. Then it turns the LED off by itself.

## step:add-button

The 555 sits in the middle of the board. Its **trigger** Pin is held high by a 10 kΩ resistor. Add a **push button** from the trigger Pin to the − side. A press will pull the trigger low for a moment.

## step:add-led

Now add an **LED** after the 470 Ω resistor on the output. Press **Run**. Then hold the button with **Press and hold** for a moment and let go. The LED should stay lit after you let go.

## hint:needs-button

Drag a push button from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:button-not-on-trigger

One side of the button must join the 555’s trigger Pin (Pin 2), where the 10 kΩ resistor ends. The other side must join the − side.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:led-not-on-output

The LED must make a chain with the 470 Ω resistor, from the 555’s output (Pin 3) to −. Its long leg goes by the resistor.

## hint:led-not-held

The LED isn’t staying on. Press **Run**, then press the button once and let go. Watch for a second or two.

## deeper:how-long

In this **monostable** mode, the output stays high while the capacitor fills through the 47 kΩ resistor. When it reaches two thirds of the supply, the 555 empties it and the output falls. The time is about

$$ t = 1.1 × R × C = 1.1 × 47000 × 0.0001 ≈ 5.2 s $$

A bigger resistor or capacitor makes the light stay on for longer.
