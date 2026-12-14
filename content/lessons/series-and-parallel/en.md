## title

Series and parallel

## summary

Joining resistors one after another, or side by side, changes the total resistance.

## overview

Two resistors can be joined in two ways.

In **series**, they sit one after the other in the same loop. The current has to go through both, so the total resistance is bigger. You just add the values.

In **parallel**, they sit side by side, with their ends joined. The current can split and take either path. That makes it easier for the current to flow, so the total resistance is smaller.

## components

- **Battery**: one battery powers both loops.
- **Resistors**: four of them, all 1 kΩ.
- **LEDs**: one for each loop, so you can compare.

## circuit

The left loop has two resistors in **series**. The right loop has two resistors in **parallel**.

Press **Run**. The right LED is much brighter, because the parallel pair has less resistance than the series pair.

Change one of the series resistors to 220 Ω. The left LED gets brighter. Then change one of the parallel resistors and see what happens on the right.

## maths

In series, add the resistances:

$$ R = R_1 + R_2 = 1000 + 1000 = 2000 $$

In parallel, two equal resistors give half the value:

$$ R = R_1 × R_2 / (R_1 + R_2) = 1000 × 1000 / 2000 = 500 $$

So the left LED gets about

$$ I = 7.2 / 2000 = 0.0036 $$

which is 3.6 mA. The right one gets about

$$ I = 7.2 / 500 ≈ 0.014 $$

which is 14 mA, four times as much.

## deeper:working-out-parallel

For any number of resistors in parallel, add up one over each resistance, then take one over the total:

$$ 1 / R = 1 / R_1 + 1 / R_2 + 1 / R_3 $$

The total is always smaller than the smallest resistor. Another way to see it: in parallel, each resistor has the full voltage across it, so each one passes its own current. The currents add up.
