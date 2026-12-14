## title

Logic: the NOT gate

## summary

Digital circuits work with just two levels, on and off. A NOT gate flips them.

## overview

So far, voltages could be anything. **Digital** circuits are simpler. They only care about two levels: **high**, near the + voltage, and **low**, near 0 V. We call high **1** and low **0**. Computers, phones and games consoles are built from billions of tiny digital switches.

A **logic gate** is a chip that looks at its inputs and sets its output high or low by a simple rule. The simplest is the **NOT gate**, also called an **inverter**. Its output is always the opposite of its input. In 0, out 1. In 1, out 0.

This chip, the 74HC04, has six NOT gates inside. We use the first one. Logic chips like this run from 5 V, so the battery is set to 5 V.

## components

- **Battery**: 5 V.
- **NOT gate**: the 74HC04, sitting across the gap in the middle of the breadboard.
- **Toggle switch**: sets the input high when it is on. It starts off.
- **Pull-down resistor**: 10 kΩ. It holds the input low when the switch is off.
- **Resistor**: 330 Ω, to keep the LED safe.
- **LED**: shows the output. Lit means 1.

## circuit

Press **Run**. The switch is off, so the input is 0. The output is the opposite, 1, so the LED is lit.

Tick the switch's **Switch on** setting. The input becomes 1, so the output becomes 0, and the LED goes out.

Without the pull-down resistor, the input would not be joined to anything when the switch is off. A loose input like this can float anywhere, so the gate can't tell if it is high or low.

## maths

Logic has its own kind of maths, called **Boolean algebra**. A NOT gate turns A into "not A":

$$ Y = NOT A $$

Its full rule fits in a **truth table**:

- A = 0 gives Y = 1
- A = 1 gives Y = 0

When the output is high, the LED's current is about:

$$ I = (V - V_LED) / R = ({{ battery.voltage }} - 2 V) / {{ resistor.resistance }} = {{ (battery.voltage - 2) / resistor.resistance : A }} $$

Right now {{ I(led) }} flows through the LED.

## deeper:logic-levels

"High" and "low" are really ranges. A 74HC part at 5 V reads anything above about 3.5 V as 1 and anything below about 1.5 V as 0; the region in between is undefined. Its outputs swing to within a few tenths of a volt of each rail, so one gate can always drive the next. CMOS inputs draw almost no current, which is why a floating input is so unpredictable, and why unused inputs on a real chip should be tied high or low.
