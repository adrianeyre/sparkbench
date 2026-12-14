## title

Comparators

## summary

A chip that tells you which of two voltages is bigger.

## overview

A **comparator** compares two voltages. It has two inputs, marked + and −, and one output. If the − input is higher than the + input, the output switches on. If not, it switches off.

It is like a referee who only answers one question: which is bigger? Comparators are used to switch things on at a set level, such as a fan when it gets too hot.

This chip, the LM393, has two comparators inside. We only use the first one. Its output can only pull **down** towards −. So the LED goes from + to the output, and it lights when the output pulls down.

## components

- **Battery**: 9 V.
- **Comparator**: the LM393, sitting across the gap in the middle of the breadboard.
- **Potentiometer**: 10 kΩ. Its wiper sets the voltage on the − input.
- **Two 10 kΩ resistors**: a voltage divider that holds the + input at half the battery voltage.
- **Resistor**: 1 kΩ, to keep the LED safe.
- **LED**: from + to the output. It lights when the output pulls down.

## circuit

Press **Run**. The knob starts at 30 %, so the − input is above half the battery voltage, and the LED is lit.

Slide the potentiometer's **Knob position** past 50 %. As soon as the − input drops below the + input, the output lets go and the LED goes out. Slide it back and the LED snaps on again.

The LED doesn't fade. A comparator's output is either on or off.

## maths

The two equal resistors hold the + input at a fixed **reference** voltage:

$$ V_ref = V × R_bottom / (R_top + R_bottom) = {{ battery.voltage * ref-bottom.resistance / (ref-top.resistance + ref-bottom.resistance) : V }} $$

The knob sets the − input:

$$ V_knob = V × (1 - knob) = {{ battery.voltage * (1 - pot.wiper) : V }} $$

When V_knob is bigger than V_ref, the output pulls down and the LED lights. Right now {{ I(led) }} flows through the LED.

## deeper:open-collector

The LM393's output is an **open-collector** transistor: it can sink current to ground but can't source any, so it needs a pull-up resistor (here, the LED and its resistor). That lets several outputs share one wire, and lets the output drive a load from a different supply voltage than the chip's own. Many comparators also add **hysteresis**, a little positive feedback, so the output doesn't chatter when the two inputs are nearly equal.
