<!-- Mission 125. Words only: the circuit and checks are in black-pill-micropython.json. -->

## title

MicroPython on the Black Pill-style board

## summary

Blink an LED from MicroPython, naming the pin by its port, as on the real board.

## complete

MicroPython named the pin "B9", just as it is printed on the board. Running MicroPython on a fast STM32 chip is what makes the Black Pill-style board different from the Blue Pill-style one.

## step:add-led

The **Black Pill-style board** sits across the breadboard. Its MicroPython Program blinks pin **B9**.

Put a **resistor** and an **LED** on the right. Wire them from **PB9** to **GND**.

## step:run

Press **Run**. The LED blinks once a second.

## tip:run

Press **Run** and watch the LED.

## hint:led-not-wired

The resistor and LED must make one path: from the board pin, through the resistor and the LED, to **GND**. The LED's long leg (the anode) must face the pin.

## hint:keep-running

Keep it running for a little longer.

## hint:led-never-on

The LED never lit. Check the wires go to the pins the Program uses.

## hint:led-never-off

The LED never went dark. Is it joined straight to a power pin instead?

## deeper:names

MicroPython on STM32 boards names each pin by its port letter and number, so `Pin("B9")` is the pin printed PB9. The C Program would use `PB9` too.
