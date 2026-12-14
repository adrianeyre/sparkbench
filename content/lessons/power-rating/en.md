## title

Power rating

## summary

Every resistor has a limit to how much heat it can handle. This Lesson goes past it on purpose.

## overview

A resistor turns electrical energy into heat. If it has to get rid of heat faster than it can, it gets too hot and is damaged.

The most power a resistor can safely handle is its **power rating**, in watts. The resistors in Sparkbench are rated for 0.5 W.

This Lesson's Circuit is meant to show a Fault. The resistor sits straight across the battery, so it gets the full 9 V.

## components

- **Battery**: 9 V.
- **Resistor**: 180 Ω, straight across the battery. It's working close to its limit.

## circuit

Press **Run**. A Fault warns that the resistor is getting hot. It is using more than 80% of its rating.

Change it to 220 Ω and press **Run** again. The warning goes away. Now try 100 Ω. The resistor uses far more than its rating and burns out. Press **Reset** to get a new one.

## maths

Power is voltage times current, and the current is the voltage divided by the resistance. Put them together:

$$ P = V^2 / R $$

With 180 Ω:

$$ P = 9 × 9 / 180 = 0.45 $$

That is 0.45 W: 90% of the 0.5 W rating. With 100 Ω:

$$ P = 81 / 100 = 0.81 $$

That is far too much.

## deeper:derating

Engineers don't run parts right at their limit. A common rule is to keep a resistor below half its rating, which engineers call **derating**. A resistor's rating also assumes cool air around it. In a hot box, it can safely handle less. For more power, use a bigger resistor (1 W, 2 W and up) or share the load between several resistors.
