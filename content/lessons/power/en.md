## title

Power

## summary

How fast a Component uses energy, and why some parts get warm.

## overview

**Power** is how fast energy is used. We measure it in watts (W). A bright lamp might use 10 W. A small LED uses much less than 1 W.

Power depends on both the push and the flow. A big push with a big flow means a lot of power. If either one is small, the power is small.

Most of the power in a circuit ends up as heat. Some of it can also become light, like in an LED.

## components

- **Battery**: supplies the energy.
- **Resistor**: turns its share of the power into heat.
- **LED**: turns most of its share into light.

## circuit

Press **Run**. Change the resistor to 220 Ω. The current goes up, so the LED and the resistor both use more power. Now try 1 kΩ. The current drops, and so does the power.

Raise the battery's **Voltage** and watch the brightness go up too.

## maths

Power is voltage times current:

$$ P = V × I $$

When the Circuit runs, the resistor has {{ V(resistor) }} across it and {{ I(resistor) }} through it:

$$ P_R = {{ V(resistor) }} × {{ I(resistor) }} = {{ V(resistor) * I(resistor) : W }} $$

So the resistor turns about {{ P(resistor) }} into heat. The LED has {{ V(led) }} across it:

$$ P_LED = {{ V(led) }} × {{ I(led) }} = {{ V(led) * I(led) : W }} $$

Together that is all the power the battery gives:

$$ P = {{ battery.voltage }} × {{ I(led) }} ≈ {{ battery.voltage * I(led) : W }} $$

## deeper:energy-and-batteries

Energy is power multiplied by time. A 9 V battery stores about 4 watt-hours. At 0.14 W, this Circuit would run for nearly 30 hours.

Battery makers often quote capacity in milliamp-hours (mAh) instead. A 500 mAh battery can give 15 mA for about 33 hours. Real batteries give out a little sooner, because their voltage drops as they run down.
