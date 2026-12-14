## title

Op-amps: the voltage follower

## summary

An op-amp that copies a voltage, but can supply much more current.

## overview

An **op-amp** (short for operational amplifier) is a chip with two inputs, + and −, and one output. It looks at the difference between its inputs and makes it far, far bigger. Even a tiny difference pushes the output right up or right down.

The magic happens when you join the output back to the − input. This is called **feedback**. Now the op-amp keeps adjusting its output until the two inputs are equal. Since the − input is joined to the output, the output ends up copying the + input.

This is a **voltage follower**. Why copy a voltage? The input hardly takes any current, but the output can supply lots. So a weak signal can drive a much bigger load.

## components

- **Battery**: 9 V, powering the op-amp.
- **Op-amp**: a 741-style chip, sitting across the gap in the middle of the breadboard.
- **Potentiometer**: 10 kΩ. Its wiper sets the voltage on the + input.
- **Wire**: joins the output back to the − input.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: driven by the op-amp's output.

## circuit

Press **Run**. The knob is at 50 %, so the output sits at half the battery voltage, and the LED glows.

Slide the potentiometer's **Knob position**. The output follows it, and the LED gets brighter or dimmer. Watch the Maths tab: the output voltage stays equal to the knob's voltage.

This op-amp can't push its output closer than about 1.5 V to either battery terminal. So above about 83 % or below about 17 %, the output stops following.

## maths

The knob sets the + input:

$$ V_in = V × (1 - knob) = {{ battery.voltage * (1 - pot.wiper) : V }} $$

The output copies it:

$$ V_out = V_in $$

From the running circuit, the output voltage is what is shared by the resistor and the LED:

$$ V_out = V_R + V_LED = {{ V(resistor) }} + {{ V(led) }} = {{ V(resistor) + V(led) : V }} $$

The op-amp supplies {{ I(led) }} to the LED, while hardly any current flows into its input.

## deeper:why-buffer

A follower is also called a **buffer**. Without it, the LED would load the potentiometer: drawing current through the wiper would drag its voltage down (see the voltage divider Lesson). The op-amp's input resistance is huge (about 1 GΩ in this model) and its output resistance is tiny, so the potentiometer sees no load at all. The op-amp also has an open-loop gain of around 100 000, which is why feedback can hold its two inputs within a few microvolts of each other.
