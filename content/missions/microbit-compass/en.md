<!-- Mission 171. Words only: the circuit and checks are in microbit-compass.json. -->

## title

A micro:bit compass

## summary

The micro:bit has a compass on board. Show which way it faces on its 5×5 LEDs, and light an LED on ring 0 when it faces north.

## complete

Your compass works. The magnetometer feels the Earth’s magnetic field, and `compass.heading()` turns it into degrees from north.

## step:add-led

The **micro:bit-style board** has a **Python** Program. Select it to read it.

Add an **LED** and a **100 Ω resistor** on the big ring **0**, the LED’s short leg to **GND**.

## step:turn-it

Press **Run**: it faces north, so the LED is lit and the display shows **N**. Select the board and set its **Compass heading** to **90°**: it shows **E**.

## tip:turn-it

Change the board’s **Compass heading** during the Run.

## hint:needs-led

Drag an **LED** from the **Parts** drawer.

## hint:led-not-grounded

The LED’s short leg (the cathode) goes to **GND**.

## hint:still-north

It still faces north. Select the board during the Run and set **Compass heading** to **90°**.

## deeper:two-sensors

One chip holds both the accelerometer and the magnetometer. A real micro:bit asks you to tilt it round to calibrate the compass first.

## deeper:rings

The big rings 0, 1 and 2 take crocodile clips. 3V and GND power what you clip on.
