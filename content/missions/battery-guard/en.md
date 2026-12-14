<!-- Mission 30. Words only: the circuit and checks are in battery-guard.json. -->

## title

Battery guard

## summary

A diode in the supply line protects a gadget if the battery goes in backwards.

## complete

Your guard diode lets current in the right way and would block it the wrong way. A Schottky diode only uses about 0.3 V, so little is wasted.

## step:add-guard

Add a **Schottky diode** from the red wire to the resistor. Its stripe faces the resistor, away from the battery.

## step:add-led

Now add the **LED** from the resistor to −. Press **Run**. The LED lights, and the diode uses only a small part of the 9 V.

## hint:needs-guard

Drag a Schottky diode from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:guard-backwards

The diode must point from + towards the resistor: its stripe (the cathode) by the resistor.

## hint:led-not-in-loop

The diode, resistor and LED must make one loop: +, diode, resistor, LED, −.

## hint:led-current

The LED current isn’t right yet.

## hint:led-dark

The LED is dark. Is it the right way round? The long leg goes to the resistor.

## hint:guard-drop

The guard diode is using too much voltage. Is it a Schottky diode?

## deeper:why-schottky

A silicon diode drops about 0.7 V, a Schottky about 0.3 V. From a 3 V coin cell, 0.7 V is nearly a quarter of the battery. If the battery goes in backwards, the diode is reverse biased and no current flows, so nothing can be damaged.
