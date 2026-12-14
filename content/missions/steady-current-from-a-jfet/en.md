<!-- Mission 382. Words only: the circuit and checks are in steady-current-from-a-jfet.json. -->

## title

Steady current from a JFET

## summary

A JFET with its gate joined to its source passes a steady current, whatever the voltage. Light an LED with one.

## complete

Your JFET keeps the LED current steady. A JFET is on until its gate is made negative, so with the gate on the source it passes its full current, called I_DSS.

## step:add-jfet

Add a **2N5457** JFET (a J201 works too). Its drain (D) goes to the LED’s short leg. Its source (S) and gate (G) both go to the black wire. Press **Run** and select the LED: a few milliamps flow.

## step:change-battery

Select the battery and set its **Voltage** to 6 V. Press **Run** again. The LED current hardly changes: the JFET holds it steady.

## tip:change-battery

Select the battery and set **Voltage** to 6 V, then press **Run**.

## hint:needs-jfet

Drag a **2N5457** or a **J201** JFET from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:jfet-not-wired

Check the legs: drain (D) to the LED’s short leg, and both source (S) and gate (G) to the black wire.

## hint:led-current

The LED current is not right yet.

## hint:led-off

The LED is dark. Check the JFET’s drain reaches the LED’s short leg.

## hint:battery-not-6v

Select the battery and set its **Voltage** to 6 V.

## deeper:two-jfets

The J201 passes about 0.6 mA and pinches off with only about 0.8 V on its gate. The 2N5457 passes about 3 mA and needs about 1.8 V. That makes the J201 good for tiny signals, and the 2N5457 for bigger currents.
