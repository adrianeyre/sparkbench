## title

A delay timer

## summary

A capacitor keeps a transistor on for a few seconds after you let go.

## overview

What if you want a light to stay on for a while after you press a button? You can build a **delay timer** with a transistor and a capacitor.

Pressing the button fills the capacitor. When you let go, the capacitor keeps feeding the transistor's base. The transistor stays on, and the light stays lit. As the capacitor empties, the base current falls, and the light goes out.

Hallway lights and car interior lights work like this.

## components

- **Battery**: 9 V.
- **Push button**: fills the capacitor while you hold it.
- **Resistor**: 1 kΩ, so the capacitor fills without a big rush of current.
- **Capacitor**: 100 µF. It stores the charge that keeps the light on.
- **Base resistor**: 47 kΩ. It lets the capacitor empty slowly into the base.
- **NPN transistor**: switches the LED.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: stays lit after you let go.

## circuit

Press **Run**, then press and hold **Hold to press** under the push button for a moment. The LED lights.

Let go. The LED stays lit for a few seconds, then fades and goes out.

Try a bigger capacitor, such as 470 µF. It holds more charge, so the LED stays on for longer. A bigger base resistor makes the delay longer too.

## maths

The capacitor empties through the base resistor. The time constant tells you roughly how long it takes:

$$ τ = R_B × C = {{ rb.resistance }} × {{ capacitor.capacitance }} = {{ rb.resistance * capacitor.capacitance : s }} $$

The LED stays bright for about this long, then fades as the base current gets too small.

Right now the capacitor has {{ V(capacitor) }} across it, and {{ I(led) }} flows through the LED.

## deeper:why-it-fades

The light fades rather than snapping off because the transistor passes from saturated, through its active region, to off. While β × I_B is more than the LED's full current, the LED is fully bright; after that the collector current follows the falling base current. For a sharp cut-off, designers add a second transistor or use a comparator or a 555 timer, which switch cleanly at a fixed voltage.
