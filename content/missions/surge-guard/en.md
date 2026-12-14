<!-- Mission 375. Words only: the circuit and checks are in surge-guard.json. -->

## title

Guard a power supply

## summary

A big capacitor gulps current when it is switched on, and a spike can arrive down the line. Add three guards: one for each problem.

## complete

The thermistor kept the capacitor’s first gulp down and then warmed up out of the way. The varistor clamped the surge, and the gas tube waits for something bigger, like lightning.

## step:add-ntc

A big capacitor and an LED hang off the line. Add the **Inrush current limiter** from + to the line, so the capacitor charges through it.

## step:add-varistor

Add a **Varistor** across the line, from the capacitor’s + leg to −. Press **Run**, select the varistor and drag its **Surge** to 1 A: the line stays well under 30 V.

## step:add-gdt

Add a **Gas discharge tube** across the line too, for bigger surges. It stays open at 9 V, so the LED is unchanged.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-ntc

Drag an **Inrush current limiter** from the **Parts** drawer.

## hint:ntc-not-in-line

The thermistor goes between + and the capacitor’s + leg.

## hint:needs-varistor

Drag a **Varistor** from the **Parts** drawer.

## hint:varistor-not-across

The varistor goes from the capacitor’s + leg to −.

## hint:not-clamped

The line went too high. Check the varistor is across the line.

## hint:needs-gdt

Drag a **Gas discharge tube** from the **Parts** drawer.

## hint:gdt-not-across

The tube goes from the capacitor’s + leg to −, like the varistor.

## hint:led-off

The LED should be on. **Run** again and check nothing shorts the line.

## deeper:why-both

A varistor reacts fast but wears out a little with every big surge. A gas tube is slower but takes huge currents. Phone lines and aerials often use both.
