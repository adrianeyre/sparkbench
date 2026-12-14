## title

Temperature sensors (thermistors)

## summary

A resistor that changes with temperature, used here as a heat alarm.

## overview

A **thermistor** is a resistor that changes with temperature. This kind is called **NTC**. Its resistance gets lower as it gets hotter.

At room temperature, 25 °C, this thermistor has 10 kΩ. In a hot drink it might have under 1 kΩ.

Here the thermistor is the top half of a voltage divider. When it gets hot, its resistance falls, so the middle of the divider rises. That turns on a transistor, which lights a warning LED. You have built a heat alarm.

## components

- **Battery**: 9 V.
- **Thermistor**: 10 kΩ at 25 °C, the top half of the divider.
- **Resistor**: 470 Ω, the bottom half of the divider.
- **Base resistor**: 10 kΩ, from the middle of the divider to the base.
- **NPN transistor**: switches the LED.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: the warning light.

## circuit

Press **Run**. At 25 °C the warning LED is dark.

Turn the thermistor's **Temperature** up. At around 40 °C the LED starts to glow, and by 60 °C it is fully on. Cool it down again and the LED goes out.

## maths

From the running circuit, the thermistor's resistance is its voltage over its current:

$$ R_T = {{ V(thermistor) / I(thermistor) : Ω }} $$

The middle of the divider sits at:

$$ V_mid = I × R_bottom = {{ I(thermistor) }} × {{ bottom.resistance }} = {{ I(thermistor) * bottom.resistance : V }} $$

When V_mid gets above about 0.7 V, the transistor turns on. Right now {{ I(led) }} flows through the LED.

## deeper:beta

An NTC thermistor follows the β equation: R = R₂₅ × e^(β (1/T − 1/298.15 K)), with T in kelvin. This one has β = 3950 K. The curve is steep but not straight, so a thermometer built with one needs a lookup table or the equation to turn resistance into temperature. PTC thermistors, whose resistance rises with heat, are used as self-resetting fuses.
