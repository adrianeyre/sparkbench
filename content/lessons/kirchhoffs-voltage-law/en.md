## title

Kirchhoff's voltage law

## summary

Around any loop, the voltages used up add to the voltage supplied.

## overview

Imagine walking around a circuit loop, starting at the battery's − terminal. The battery lifts you up by its voltage. Each resistor you pass through drops you back down a bit. When you get back to the start, you must be at the same level you began at.

So, around any loop, the voltage the battery supplies equals the total voltage dropped across the parts. This is **Kirchhoff's voltage law**, Kirchhoff's second rule.

It's like a walk in the hills that starts and ends at the same place. However you go, every metre you climb up, you must also come down.

## components

- **Battery**: 9 V.
- **Resistor R1**: 1 kΩ.
- **Resistor R2**: 2.2 kΩ.
- **Resistor R3**: 4.7 kΩ.

All three resistors are in one loop with the battery.

## circuit

Press **Run**, then look at the Maths tab. It shows the voltage across the battery, and across each resistor.

The biggest resistor gets the biggest share of the voltage. But the three always add up to the battery's voltage.

Change one of the resistors on the Circuit tab. The shares change, but the total stays the same.

## maths

The battery supplies:

$$ V = {{ V(battery) }} $$

The voltage across each resistor is:

$$ V_1 = {{ V(r1) }} $$

$$ V_2 = {{ V(r2) }} $$

$$ V_3 = {{ V(r3) }} $$

Add them up:

$$ V_1 + V_2 + V_3 = {{ V(r1) + V(r2) + V(r3) : V }} $$

This is the same as the battery's voltage. Kirchhoff's voltage law says:

$$ V = V_1 + V_2 + V_3 $$

## deeper:internal-resistance

The battery shows a little less than 9 V because it has about 1 Ω of internal resistance, which drops a few millivolts inside it while current flows. Kirchhoff's voltage law still holds: count that internal drop too and the EMF of exactly 9 V equals the sum of every drop. The law is really conservation of energy: a charge that goes round a loop and ends where it started has gained and lost the same energy. Writing it for every loop in a circuit is called mesh analysis.
