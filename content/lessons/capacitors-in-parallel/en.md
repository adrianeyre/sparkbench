## title

Capacitors in parallel

## summary

Side by side, capacitors add up to one bigger capacitor.

## overview

Two capacitors side by side, joined + to + and − to −, are **in parallel**. Together they act like one bigger capacitor. Their plates are joined, so it is as if the plates got bigger. Bigger plates hold more charge.

So in parallel, you just add the capacitances. A bigger capacitor takes longer to fill through the same resistor.

This is the opposite of resistors. Resistors in series add up, but capacitors in parallel add up.

## components

- **Battery**: 9 V.
- **Resistor**: 10 kΩ. It slows down the filling.
- **Capacitor C1**: 100 µF.
- **Toggle switch**: joins capacitor C2 alongside C1. It starts on.
- **Capacitor C2**: 100 µF.

## circuit

Press **Run** and watch the voltage on the Maths tab. With both capacitors joined, it climbs slowly towards 9 V.

Press **Reset**, untick the switch's **Switch on** setting, and run it again. Now only C1 is filling, so the voltage climbs twice as fast.

Try changing C2 to 470 µF. The total gets much bigger, so filling takes much longer.

## maths

In parallel, the capacitances add up:

$$ C = C_1 + C_2 = {{ c1.capacitance }} + {{ c2.capacitance }} = {{ c1.capacitance + c2.capacitance : F }} $$

The time constant uses the total:

$$ τ = R × C = {{ resistor.resistance }} × {{ c1.capacitance + c2.capacitance : F }} = {{ resistor.resistance * (c1.capacitance + c2.capacitance) : s }} $$

After one time constant, the capacitors reach 63 % of the battery voltage. Right now they have {{ V(c1) }} across them. (With the switch off, only C1 counts, and τ is half as long.)

## deeper:series

In series, capacitors work the other way round: 1 / C = 1 / C₁ + 1 / C₂, so the total is smaller than either one. Two equal capacitors in series give half the capacitance, but each only has half the voltage across it. Engineers sometimes do this to build a capacitor that can take a higher voltage than either part alone.
