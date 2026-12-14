<!-- Mission 369. Words only: the circuit and checks are in irf520-fan.json. -->

## title

Fan speed control

## summary

A greenhouse fan runs from 9 V, too much for a board’s Pin. Drive it through an IRF520 MOSFET module and set its speed with PWM.

## complete

The fan speeds up and slows down. PWM switches the MOSFET fully on and off hundreds of times a second, and the motor feels the average. From a 5 V board the IRF520 turns fully on; from a 3.3 V board it would barely conduct.

## step:add-indicator

The board’s **D9** drives **SIG** of the IRF520 module on the Bench, and the module switches the fan. Add a red LED to show the PWM, from the 1 kΩ resistor on D9 to −. Press **Run**: it glows dimly, at a fifth of full duty.

## step:speed-up

Keep the Run going. Every half second the duty climbs, and the fan speeds up.

## tip:speed-up

Leave the Run going for two more seconds and watch the fan.

## hint:needs-mosfet

The **MOSFET module (IRF520)** should be on the Bench. Drag one from the **Parts** drawer.

## hint:needs-indicator

Drag an **LED** from the **Parts** drawer onto the breadboard.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:sig-not-on-d9

The module’s **SIG** must reach **D9**, where the Program sends PWM.

## hint:indicator-off

The LED should glow. Its long leg goes to the 1 kΩ resistor and its short leg to −.

## hint:fan-still

Let the Run go on: the duty reaches 153 after a second and a half.

## deeper:three-volts

The IRF520 needs about 4 V between gate and source before it conducts well, and 10 V to turn fully on. A 3.3 V board leaves it barely on: the motor hums but hardly turns. For 3.3 V boards, pick a logic-level MOSFET such as the IRLZ44N.
