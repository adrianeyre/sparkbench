<!-- Mission 81. Words only: the circuit and checks are in latch-memory.json. -->

## title

One bit of memory

## summary

Two NOR gates that feed each other remember which button you pressed last.

## complete

Your latch remembers. Tap set and the LED stays on after you let go. Tap reset and it stays off. Memory chips hold billions of tiny circuits like this.

## step:add-set

Two NOR gates are joined in a loop, with an LED on one output. Add a **push button** from the + side to the **set** input. Press **Run**. Tap the button with **Press and hold**, then let go. The LED stays on.

## step:add-reset

Add a second **push button** from the + side to the **reset** input. Press **Run**. Tap set, then tap reset. The LED goes off and stays off.

## hint:needs-button

Drag a push button from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:set-not-on-input

The button must join the + side to the set input (Pin 5), by the 10 kΩ resistor with nothing else on it.

## hint:led-forgot

The LED isn’t staying on. Press **Run**, tap the set button and let go, then watch.

## hint:needs-second-button

Add a second push button for reset.

## hint:reset-not-on-input

The second button must join the + side to the reset input (Pin 1), next to the small capacitor.

## hint:never-set

The LED never came on. Tap the set button first.

## hint:led-not-reset

The LED is still on. Tap the reset button, and check that it joins + to the reset input.

## deeper:feedback

Each NOR gate’s output feeds the other’s input. Once the LED side is high, it holds the other gate low, which holds it high: the loop keeps itself going. This is called a **set–reset latch**. The 1 µF capacitor gives reset a short push when the power comes on, so the latch always starts off.
