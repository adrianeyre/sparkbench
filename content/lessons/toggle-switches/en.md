## title

Toggle switches

## summary

A switch that stays where you leave it: on or off.

## overview

A **toggle switch** has a lever that stays in place. Flick it on and it stays on. Flick it off and it stays off. Light switches in your home work like this.

Inside, a metal contact joins the two Pins when the switch is on. When it is off, the contact moves away and leaves a gap. Engineers say a switch that is on is **closed**, and one that is off is **open**.

## components

- **Battery**: 9 V.
- **Toggle switch**: starts off (open).
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: shows when current flows.

## circuit

Press **Run**. The LED is dark, because the switch is open.

Tick the switch's **Switch on** setting. The gap closes and the LED lights straight away. Untick it and the LED goes out. The switch stays wherever you leave it, even after you Reset.

## maths

A closed switch has almost no resistance, so it doesn't change the current:

$$ I = (9 - 2.1) / 470 ≈ 0.015 $$

An open switch is a gap with a huge resistance. Almost no current gets through:

$$ I ≈ 0 $$

## deeper:poles-and-throws

Switches are described by **poles** (how many separate circuits they control) and **throws** (how many positions each one can connect to). This switch is single-pole, single-throw (SPST): one circuit, on or off. A single-pole, double-throw (SPDT) switch picks between two paths, like the switch at the top and bottom of a staircase.
