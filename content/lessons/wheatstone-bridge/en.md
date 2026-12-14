## title

The Wheatstone bridge

## summary

Two voltage dividers side by side can measure a resistance very exactly.

## overview

A **Wheatstone bridge** is two voltage dividers side by side, with a meter joining their middles.

On the left, resistor R1 sits above an unknown resistor, Rx. On the right is a potentiometer. A meter measures the voltage between the two middle points, A and B.

If the two dividers share the voltage in the same way, A and B are at the same voltage, and the meter reads 0 V. The bridge is **balanced**. You turn the knob until the meter reads zero. Then the knob's position tells you the unknown resistance. Checking for exactly zero is much easier than reading a number exactly, so a bridge can measure very precisely.

## components

- **Battery**: 9 V, across both dividers.
- **Resistor R1**: 1 kΩ, the top of the left divider.
- **Resistor Rx**: 2.2 kΩ. Pretend you don't know this one.
- **Potentiometer**: 10 kΩ, the right divider. Its wiper is point B.
- **Meter**: a 1 MΩ resistor joining A and B. A real voltmeter also has a very high resistance, so it takes almost no current. The Maths tab shows the voltage across it.

## circuit

Press **Run**, then look at the Maths tab. The meter reads well above 0 V: the bridge is not balanced.

Go back to the Circuit tab and change the potentiometer's **Knob position**. Watch the meter on the Maths tab. Find the position where it reads close to 0 V. That is somewhere near 31 %.

Then read off the unknown resistance on the Maths tab. Try a different Rx and balance the bridge again.

## maths

Point A, the middle of the left divider, is at:

$$ V_A = V × R_x / (R_1 + R_x) = {{ battery.voltage * rx.resistance / (r1.resistance + rx.resistance) : V }} $$

Point B, the potentiometer's wiper, is at:

$$ V_B = V × (1 - knob) = {{ battery.voltage * (1 - pot.wiper) : V }} $$

The meter shows the difference between them. The meter reads {{ V(meter) }}.

When the meter reads 0 V, the bridge is balanced. Then the two dividers have the same ratio, so the unknown resistance is:

$$ R_x = R_1 × (1 - knob) / knob = {{ r1.resistance * (1 - pot.wiper) / pot.wiper : Ω }} $$

## deeper:strain-gauges

At balance, R₁ / R_x = R_top / R_bottom, and that holds whatever the battery voltage is, so a drifting supply doesn't spoil the measurement. That's why bridges are still everywhere: strain gauges in digital scales, pressure sensors and many temperature sensors sit in a bridge, where a tiny change in one resistor unbalances it and makes a small voltage that an amplifier can boost. Samuel Hunter Christie invented the circuit in 1833; Charles Wheatstone made it famous ten years later.
