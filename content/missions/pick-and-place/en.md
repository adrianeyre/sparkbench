<!-- Mission 134. Words only: the circuit and checks are in pick-and-place.json. -->

## title

Pick and place

## summary

Build a pick-and-place arm: a stepper on an A4988 finds home on a microswitch, then an electromagnet carries a part across.

## complete

Your arm works like a real pick-and-place machine. A stepper has no idea where it is when it starts, so it first steps slowly back until it presses the **end stop**. From there it counts steps to every place it goes. The diode across the electromagnet keeps the transistor safe each time the magnet lets go.

## step:add-end-stop

A stepper can’t tell where it is when it starts. Add a **microswitch** from the board’s pin 2 to the − rail: the arm’s **end stop**. Press **Run**: the arm steps slowly backwards, looking for home. Select the microswitch and use **Press and hold**, as the arm would when it reaches it.

## step:add-flyback

Each time the electromagnet lets go, its coil kicks back a big voltage spike. Add a **diode** across the coil, its stripe to the + rail, so the spike goes round the coil and not through the transistor. Press **Run** and press the microswitch again: the arm homes, then picks up and places a part.

## hint:needs-microswitch

Drag a microswitch from the **Parts** drawer.

## hint:switch-not-on-pin

One leg of the microswitch must share a column with the board’s pin 2.

## hint:switch-not-to-minus

The microswitch’s other leg must reach the − rail.

## hint:diode-not-on-coil

The diode’s plain end must join the electromagnet’s B terminal, where the transistor pulls it low.

## hint:diode-not-to-plus

The diode’s striped end must reach the + rail.

## hint:magnet-current

The electromagnet isn’t pulling hard enough yet.

## hint:magnet-off

The electromagnet never switched on. The arm waits at home until the microswitch is pressed: select it and use **Press and hold**.

## deeper:homing

A stepper counts steps but can’t feel where it is. If it misses a step, or is moved by hand while switched off, every place it goes after is wrong. That is why 3D printers and CNC machines **home** each axis at the start: they move slowly until they press an end stop, then call that place zero.

## deeper:why-a-tip120

A board pin gives only about 20 mA, but the electromagnet takes about 600 mA from 12 V. The **TIP120** is a Darlington transistor: two transistors in one, so a tiny base current switches a big one.
