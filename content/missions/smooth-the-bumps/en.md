<!-- Mission 35. Words only: the circuit and checks are in smooth-the-bumps.json. -->

## title

Smooth the bumps

## summary

A diode lets through half of each wave. A capacitor fills the gaps between them.

## complete

The LED glows steadily now. The capacitor charges at the top of each wave and feeds the LED while the diode is blocking. That is called smoothing.

## step:add-diode

The supply swings + and − 50 times a second. Add a **rectifier diode** from the red wire to the LED’s resistor, stripe to the resistor. Press **Run**. The LED flickers on and off.

## step:add-capacitor

Add a **capacitor** from the end of the diode to −, stripe to −. Press **Run**. Now the LED glows without a break.

## hint:needs-diode

Drag a rectifier diode from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:diode-not-in-place

The diode, resistor and LED must make one loop: + side, diode (stripe last), resistor, LED, − side.

## hint:keep-running

Keep the Run going for a moment.

## hint:led-dark

The LED stays dark. Is the diode the right way round?

## hint:no-gaps

The LED never goes off. Is the diode in the loop?

## hint:needs-capacitor

Drag a capacitor from the **Parts** drawer onto the board.

## hint:capacitor-plus

The capacitor’s + leg must share a column with the diode’s stripe end.

## hint:capacitor-minus

The capacitor’s − leg (by the stripe) must join the − side.

## hint:flickers

The LED still dips between waves. Is the capacitor in place, + by the diode?

## deeper:ripple

Between two wave tops (20 ms apart) the LED draws about 5 mA from the capacitor. The voltage drops by I × t / C = 0.005 × 0.02 / 0.0001 = 1 V. That dip is the **ripple**. A bigger capacitor gives less ripple. Every mains adapter smooths its output this way.
