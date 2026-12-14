## title

Op-amps: the non-inverting amplifier

## summary

Two resistors set how many times an op-amp makes a voltage bigger.

## overview

A voltage follower copies its input. What if you only feed **part** of the output back to the − input?

Here, two resistors make a voltage divider from the output. Only a share of the output gets back to the − input. The op-amp still makes its inputs equal. So now the output has to be **bigger** than the input, to make that share equal to the input.

This is a **non-inverting amplifier**. "Non-inverting" means the output goes up when the input goes up. How much bigger the output is, its **gain**, is set by just two resistors.

## components

- **Battery**: 9 V, powering the op-amp.
- **Op-amp**: a 741-style chip, sitting across the gap in the middle of the breadboard.
- **Potentiometer**: 10 kΩ. Its wiper sets the input voltage on the + input.
- **Feedback resistor Rf**: 10 kΩ, from the output to the − input.
- **Ground resistor Rg**: 10 kΩ, from the − input to −.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: driven by the output.

## circuit

Press **Run**. The input is 1.8 V and the gain is 2, so the output is 3.6 V and the LED glows.

Slide the potentiometer's **Knob position**. The output moves twice as far as the input.

Now change **Rf** to 22 kΩ. The gain goes up to 3.2, and the LED gets brighter. If the output tries to go above about 7.5 V, it gets stuck there: the op-amp can't go any higher on a 9 V battery.

## maths

The gain is set by the two resistors:

$$ gain = 1 + R_f / R_g = 1 + {{ rf.resistance }} / {{ rg.resistance }} = {{ 1 + rf.resistance / rg.resistance }} $$

The knob sets the input:

$$ V_in = {{ battery.voltage * (1 - pot.wiper) : V }} $$

So the output should be:

$$ V_out = gain × V_in = {{ (1 + rf.resistance / rg.resistance) * battery.voltage * (1 - pot.wiper) : V }} $$

From the running circuit, the output is what is shared by the resistor and the LED:

$$ V_out = {{ V(resistor) + V(led) : V }} $$

## deeper:negative-feedback

Feeding part of the output back to the inverting input is **negative feedback**. It trades the op-amp's enormous, unreliable open-loop gain for a smaller gain set only by resistors, which is accurate and stable. Feedback also lowers distortion and widens bandwidth. With the input on the − pin instead (an **inverting** amplifier), the gain is −R_f / R_in, but that needs a split supply, with + and − rails either side of 0 V.
