## title

Current gain

## summary

A transistor makes a small current about 200 times bigger.

## overview

A transistor doesn't just switch on and off. In between, it can **amplify**. The current into the collector follows the current into the base, but much bigger.

How many times bigger is called the **current gain**. Its symbol is β (the Greek letter beta). For the small transistor here, β is about 200. So 10 µA into the base lets about 2 mA through the collector.

This is how a tiny signal, such as one from a microphone, can be made strong enough to drive a speaker.

## components

- **Battery**: 9 V.
- **Potentiometer**: 10 kΩ. Its wiper sets the voltage feeding the base.
- **Base resistor**: 220 kΩ. It turns that voltage into a very small base current.
- **NPN transistor**: amplifies the base current.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: its brightness shows the collector current.

## circuit

Press **Run**. The LED glows dimly.

Now slide the potentiometer's **Knob position** towards 0 %. The base gets more current, and the LED gets brighter. Slide it towards 100 % and the LED dims and goes out.

Watch the Maths tab as you turn the knob. The collector current stays about 200 times the base current.

## maths

The collector current is the base current times the gain:

$$ I_C = β × I_B $$

The base current comes from the wiper voltage, less the 0.7 V lost at the base:

$$ I_B ≈ ({{ battery.voltage * (1 - pot.wiper) : V }} - 0.7 V) / {{ rb.resistance }} = {{ (battery.voltage * (1 - pot.wiper) - 0.7) / rb.resistance : A }} $$

From the running circuit:

$$ I_B = {{ I(rb) }} $$

$$ I_C = {{ I(led) }} $$

$$ β = I_C / I_B = {{ I(led) / I(rb) }} $$

## deeper:beta

β (also written h_FE) varies a lot from one transistor to the next, often by a factor of two or more even in the same batch, and it changes with temperature and current. Good designs don't rely on its exact value. A switch gives the base plenty of extra current; an amplifier uses resistors and negative feedback so its gain is set by the resistors, not by β. If you push the base current high enough, the collector current stops following it: the transistor has saturated.
