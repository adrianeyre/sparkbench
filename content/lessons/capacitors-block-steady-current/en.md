## title

Capacitors block steady current

## summary

Current flows through a capacitor only while it is filling up.

## overview

The two plates in a capacitor never touch. So how can current flow "through" one?

When you first connect a capacitor, charge rushes onto one plate and pushes the same amount off the other plate. For a moment, current flows all the way round the circuit. But as the capacitor fills, the flow slows down. Once it is full, the current stops.

So a capacitor lets **changing** current through, but blocks **steady** current. This is very useful. It lets a circuit pass on quick changes, such as sound, while blocking a steady voltage.

## components

- **Battery**: 9 V.
- **Toggle switch**: starts off.
- **Capacitor**: 1000 µF, in series with the LED. Its long leg goes to +.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: shows when current flows.

## circuit

Press **Run**, then tick the switch's **Switch on** setting. The LED flashes, then fades out. The current only flows while the capacitor fills.

Untick **Switch on** and tick it again. Nothing happens this time, because the capacitor is still full. Press **Reset** to empty it and try again.

Try a 100 µF capacitor. It fills ten times faster, so the flash is much shorter.

## maths

At the moment you switch on, the capacitor is empty, so it acts like a plain wire. The LED gets its biggest current:

$$ I = (V - V_LED) / R $$

$$ I = ({{ battery.voltage }} - 2 V) / {{ resistor.resistance }} = {{ (battery.voltage - 2) / resistor.resistance : A }} $$

The current then dies away. The time constant tells you how fast:

$$ τ = R × C = {{ resistor.resistance }} × {{ capacitor.capacitance }} = {{ resistor.resistance * capacitor.capacitance : s }} $$

Right now {{ I(led) }} flows through the LED, and the capacitor has {{ V(capacitor) }} across it.

## deeper:coupling

Engineers call a capacitor used this way a **coupling** or **DC-blocking** capacitor. Between two stages of an audio amplifier, it passes the sound (which keeps changing) but blocks each stage's steady bias voltage. The faster a signal changes, the more easily it gets through: a capacitor's opposition to AC, its reactance, is 1 / (2πfC), so it falls as the frequency f rises.
