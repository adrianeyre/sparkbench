## title

Kirchhoff's current law

## summary

All the current that flows into a junction must flow out again.

## overview

A **junction** is a place where wires split or join. Current can't pile up at a junction, and it can't vanish. So all the current that flows in must flow out again.

This is **Kirchhoff's current law**. It is named after Gustav Kirchhoff, a German scientist, who wrote it down in 1845.

Think of water pipes. If 3 litres a minute flow into a pipe that splits in two, then 3 litres a minute must flow out of the two pipes together. They might share it 2 and 1, but the total is still 3.

## components

- **Battery**: 9 V.
- **Resistor R1**: 1 kΩ. All the current flows through it, into the junction.
- **Resistor R2**: 2.2 kΩ, one path out of the junction.
- **Resistor R3**: 4.7 kΩ, the other path out.

## circuit

Press **Run**, then look at the Maths tab. It shows the current flowing into the junction, and the current in each path out.

The current splits between R2 and R3. More of it takes the easier path, through the smaller resistor. But the two add up to the current that came in.

Change R2 or R3 on the Circuit tab. The currents change, but the total out always matches the current in.

## maths

The current flowing into the junction, through R1:

$$ I_1 = {{ I(r1) }} $$

The currents flowing out, through R2 and R3:

$$ I_2 = {{ I(r2) }} $$

$$ I_3 = {{ I(r3) }} $$

Add up the currents out:

$$ I_2 + I_3 = {{ I(r2) + I(r3) : A }} $$

This is the same as I_1. Kirchhoff's current law says the current in equals the current out:

$$ I_1 = I_2 + I_3 $$

## deeper:charge

The law is conservation of charge: charge can't be created or destroyed, and in a circuit it can't build up at a point either (except on a capacitor's plates). Counting currents into a node as positive and out as negative, the law becomes "the currents at a node sum to zero": Σ I = 0. Circuit simulators, including this one, work by writing that equation for every node and solving them all together, which is called nodal analysis.
