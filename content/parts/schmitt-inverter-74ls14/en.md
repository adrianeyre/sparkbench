<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **Schmitt inverter (74LS14)** chip holds six inverters with Schmitt-trigger inputs. Each switches at a higher voltage going up than going down, so it ignores small wobbles on a signal.

It is a 14-pin chip with a notch marking pin 1, pin 14 to +5 V and pin 7 to ground. It belongs to the LS, or low-power Schottky, TTL family and needs 5 V.

With a resistor and a capacitor it makes a simple oscillator, a circuit that ticks on and off by itself. It is also used for debouncing, cleaning up the jittery signal from a pushbutton.
