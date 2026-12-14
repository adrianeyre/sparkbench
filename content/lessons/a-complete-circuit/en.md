## title

A complete circuit

## summary

Current only flows when there's a full loop from + back to −.

## overview

A **circuit** is a loop. Current leaves the battery's + end, goes through the Components, and comes back to the − end. If the loop is broken anywhere, the current stops everywhere.

A gap in the loop is called an **open circuit**. A loop with no gaps is a **closed** or complete circuit.

A switch is just a handy way to make a gap or close it. When the switch is off, there is a gap and nothing flows.

## components

- **Battery**: gives the push.
- **Toggle switch**: opens or closes a gap in the loop.
- **Resistor**: keeps the current safe for the LED.
- **LED**: shows you when current is flowing.

## circuit

Press **Run**. The switch starts on, so the loop is complete and the LED glows.

Now untick the switch's **Switch on** setting. The loop has a gap, so the current stops and the LED goes dark. The battery still has its push, but there is nowhere for the current to go.

## maths

In a single loop, the current is the same all the way round. It isn't used up as it goes. Here it is about

$$ I = (9 - 2.1) / 470 ≈ 0.015 $$

That is 15 mA in the resistor, 15 mA in the LED and 15 mA in the switch. With the switch off, it is 0 mA everywhere.

## deeper:short-circuits

A **short circuit** is a loop with almost no resistance, such as a wire straight from + to −. With nothing to hold it back, the current becomes huge. Wires get hot, batteries can be damaged and real ones can even catch fire. Always put something with resistance in the loop. Sparkbench checks for shorts before each Run and warns you.
