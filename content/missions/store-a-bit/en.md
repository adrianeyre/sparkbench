<!-- Mission 84. Words only: the circuit and checks are in store-a-bit.json. -->

## title

Store a bit

## summary

A D flip-flop copies its data input only when the clock button is pressed. Then it holds it.

## complete

Your flip-flop stored a bit. The data switch set what to save, and the clock button said when. The LED keeps that value until the next clock press, whatever the switch does.

## step:add-data-switch

Add a **toggle switch** from the + side to the flip-flop’s D input (Pin 2). Tick **Switch on**. Press **Run**. The LED stays dark: D is high, but nothing has told the flip-flop to copy it yet.

## step:add-clock-button

Add a **push button** from the + side to the clock input (Pin 3). Press **Run**. Tap the button with **Press and hold** and let go. The LED lights and stays lit.

## hint:needs-switch

Drag a toggle switch from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:switch-not-on-d

The switch must join the + side to the D input (Pin 2), by the first 10 kΩ resistor.

## hint:led-on-too-soon

The LED came on before any clock press. Check that the switch goes to D (Pin 2), not to the clock input.

## hint:needs-button

Drag a push button from the **Parts** drawer.

## hint:button-not-on-clock

The button must join the + side to the clock input (Pin 3), by the second 10 kΩ resistor.

## hint:bit-not-stored

The LED is off. Is the data switch on? Tap the clock button once and let go.

## deeper:edges

The flip-flop acts only at the moment the clock goes from low to high: the **rising edge**. The rest of the time, D can change and Q ignores it. Computers use rows of flip-flops like this, called **registers**, all sharing one clock, so every bit changes at the same instant.
