<!-- Mission 75. Words only: the circuit and checks are in reset-pin-control.json. -->

## title

The reset Pin

## summary

Use the 555’s reset Pin to stop and start a flashing LED with a button.

## complete

The button now works as a gate. While reset is low, the 555 is stopped and its output stays low. Hold the button and reset goes high, so the LED flashes.

## step:add-pull-down

The 555’s **reset** Pin is not joined to anything yet. Add a **resistor** from the reset Pin to the − side. Set its **Resistance** to 10 kΩ. Press **Run**. The reset Pin is now low, so the LED stays dark.

## step:add-button

Add a **push button** from the + side to the reset Pin. Press **Run**, then hold the button down with **Press and hold**. The LED should flash while you hold it.

## hint:needs-resistor

Drag a resistor from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:pull-down-not-to-minus

The resistor must go from the reset Pin to the − side, and be between 4.7 kΩ and 100 kΩ. Set its **Resistance** to 10 kΩ.

## hint:led-should-be-off

The LED should stay dark while reset is low. Check that the resistor joins reset to −.

## hint:needs-button

Drag a push button from the **Parts** drawer.

## hint:keep-running

Keep holding the button for a couple of seconds.

## hint:never-on

The LED hasn’t flashed. Is the button held? It must join the + side to the reset Pin.

## hint:never-off

The LED stays on. Check the timing parts around the 555.

## deeper:pull-down

A Pin joined to nothing **floats**: it can read high or low by chance. The 10 kΩ **pull-down** resistor holds reset firmly low. When the button joins reset to +, it wins, because the button has almost no resistance. Only about 1 mA flows through the pull-down while you press.
