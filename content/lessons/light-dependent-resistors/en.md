## title

Light sensors (LDRs)

## summary

A resistor whose resistance falls as the light gets brighter.

## overview

A **light-dependent resistor**, or **LDR**, is a sensor. It is a resistor that changes with light. In the dark, its resistance is very high. In bright light, its resistance is low.

On top is a wiggly track of a special material. When light hits it, the material lets current through more easily.

LDRs are cheap and simple. Street lights, night lights and some toys use them to tell day from night.

## components

- **Battery**: 9 V.
- **Light sensor (LDR)**: its resistance follows the light.
- **Resistor**: 220 Ω, to keep the LED safe in bright light.
- **LED**: its brightness shows the current.

## circuit

Press **Run**. The LED glows.

Under the LDR, find **Light level** in **Sensors and buttons**. Turn it up towards 10 000 lux, as bright as daylight. The LDR's resistance falls, and the LED gets brighter. Turn it down to 1 lux, about as dark as a moonlit night. The LED goes out.

## maths

All the parts are in series, so the same current flows through them all. The LDR and resistor share the voltage that is left after the LED:

$$ I = (V - V_LED) / (R_LDR + R) $$

From the running circuit, the LDR's resistance is its voltage over its current:

$$ R_LDR = V / I = {{ V(ldr) }} / {{ I(ldr) }} = {{ V(ldr) / I(ldr) : Ω }} $$

The LED's current is {{ I(led) }}. Turn the light up and watch R_LDR fall.

## deeper:curve

This LDR has about 10 kΩ at 10 lux, and its resistance falls along a straight line on a log–log graph: R = 10 kΩ × (10 / lux)^0.7. That makes it handy over a huge range of brightness, from moonlight to sunlight, but it's slow (tens of milliseconds) and not very precise. For exact light measurements engineers use a photodiode or a light-sensor chip instead.
