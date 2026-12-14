## title

Ohm's law

## summary

How voltage, current and resistance are linked, and why an LED needs a resistor.

## overview

**Voltage** pushes electric charge round a circuit. **Current** is how much charge flows each second. **Resistance** is how hard it is for the current to flow.

Ohm's law links the three. Double the voltage and the current doubles. Double the resistance and the current halves.

## components

- **Battery**: supplies the voltage (9 V here).
- **Resistor**: limits the current. Its value is in ohms (Ω).
- **LED**: lights up when current flows from its long leg (anode) to its short leg (cathode). It uses about 1.8 V when lit.

## circuit

Press **Run** to switch the Circuit on. Then change the resistor's value and watch the LED. A smaller resistor lets more current through, so the LED glows brighter.

## maths

Ohm's law:

$$ I = V / R $$

The LED uses about 1.8 V, so the resistor gets the rest of the battery's {{ battery.voltage }}. When the Circuit runs, the resistor has this much across it:

$$ V_R = {{ V(resistor) }} $$

With a {{ resistor.resistance }} resistor, the current is:

$$ I = {{ V(resistor) }} / {{ resistor.resistance }} = {{ V(resistor) / resistor.resistance : A }} $$

The simulator measures {{ I(led) }} through the LED, the same current. Pick a different resistor on the Circuit tab and watch these numbers change.

## deeper:why-a-resistor-gets-warm

A resistor turns electrical energy into heat. The power it gives off is

$$ P = I^2 × R $$

With 7.2 mA through 1000 Ω that is about 0.05 W, far below the 0.5 W the resistor is rated for.
