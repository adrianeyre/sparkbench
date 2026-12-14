## title

The RC time constant

## summary

How fast a capacitor fills up through a resistor.

## overview

A **capacitor** stores electric charge, a bit like a tiny tank. When you connect it to a battery through a resistor, it does not fill at once. The resistor slows the current, so the capacitor fills up bit by bit.

It fills fast at first, then slower and slower as it gets close to full. The **time constant** tells you how quick this is. A bigger resistor or a bigger capacitor makes it slower.

## components

- **Battery**: 9 V to charge the capacitor.
- **Resistor**: 10 kΩ. It sets how fast the current can flow.
- **Capacitor**: 100 µF. It stores the charge. Its long leg goes to +.

## circuit

Press **Run** and watch the capacitor's voltage on the Maths tab, or with the oscilloscope on the Bench. It climbs quickly at first, then levels off near 9 V. Press **Reset** to empty it again. Try a smaller resistor: it fills faster.

## maths

The time constant is called τ (the Greek letter tau). It is the resistance times the capacitance:

$$ τ = R × C $$

$$ τ = {{ resistor.resistance }} × {{ capacitor.capacitance }} = {{ resistor.resistance * capacitor.capacitance : s }} $$

After one time constant, the capacitor has charged to 63 % of the battery's voltage:

$$ V_C = 0.63 × {{ battery.voltage }} = {{ 0.63 * battery.voltage : V }} $$

Right now the capacitor has {{ V(capacitor) }} across it, and {{ I(resistor) }} flows through the resistor to fill it.

## deeper:five-time-constants

The capacitor's voltage follows V_C = V × (1 − e^(−t/τ)). After 2τ it reaches 86 %, after 3τ 95 %, and after 5τ more than 99 %. Engineers usually treat it as full after five time constants. The same curve, upside down, describes a capacitor emptying through a resistor.
