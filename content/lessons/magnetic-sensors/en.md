## title

Magnetic sensors (reed switches)

## summary

A switch that closes when a magnet comes near.

## overview

A **reed switch** is a switch with no button. Inside a small glass tube are two thin strips of metal, called reeds, with a tiny gap between them.

When a magnet comes close, it pulls the reeds together. They touch, and the switch closes. Take the magnet away, and the reeds spring apart again.

Burglar alarms use reed switches on doors and windows. A magnet sits on the door. When the door opens, the magnet moves away, and the alarm knows.

## components

- **Battery**: 9 V.
- **Reed switch**: closes when a magnet is near.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: lights when the switch is closed.

## circuit

Press **Run**. The magnet starts 50 mm away, and the LED is dark.

Under the reed switch, turn **Magnet distance** down. When the magnet gets within about 10 mm, the switch closes and the LED lights.

Now move the magnet slowly away again. The switch doesn't open until the magnet is about 15 mm away. This gap stops the switch from flickering on and off.

## maths

When the switch is closed it acts like a wire, so the LED's current is:

$$ I = (V - V_LED) / R = ({{ battery.voltage }} - 2 V) / {{ resistor.resistance }} = {{ (battery.voltage - 2) / resistor.resistance : A }} $$

When it is open, there is a gap, and no current flows. Right now {{ I(led) }} flows through the LED.

## deeper:hall

A **Hall-effect sensor** does the same job with no moving parts: a magnetic field pushes the current in a thin slice of semiconductor to one side, making a small voltage that a built-in circuit turns into a clean on/off output. Hall sensors last longer than reed switches and can be read thousands of times a second, so they're used for bike speedometers, brushless motors and phone lid detection.
