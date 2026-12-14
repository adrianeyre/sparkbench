<!-- Mission 181. Words only: the circuit and checks are in is-the-tomato-ripe.json. -->

## title

Is the tomato ripe?

## summary

A greenhouse robot needs to pick only ripe tomatoes. Use an AS7341 spectral sensor to compare the red and green light coming off a tomato.

## complete

Your ripeness tester works. Fruit sorting machines do this thousands of times a minute, and some look at colours we can’t see, in the near infrared, to tell if fruit is bruised inside.

## step:add-spectral

The board has a **C** Program and a green **ripe** LED on D13. Select the board to read it.

Add the **AS7341 spectral sensor**. Wire **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**. Press **Run** and open the **Serial monitor**.

## step:ripe

Hold up a ripe tomato: select the AS7341 and set its **Colour** to **red**. Much more red light than green: the ripe LED lights.

## tip:ripe

Keep it running and set the AS7341’s **Colour** to red.

## hint:needs-spectral

Drag an **AS7341 spectral sensor** from the **Parts** drawer.

## hint:spectral-not-wired

The AS7341 needs **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.

## hint:no-spectrum

Press **Run** and open the **Serial monitor**.

## hint:not-ripe

The ripe LED is off. Keep it running, select the AS7341 and set its **Colour** to red.

## deeper:channels

A colour sensor has three channels, red, green and blue, like your eyes. The AS7341 has eight narrow ones from violet (415 nm) to deep red (680 nm), plus clear and near infrared, so it can tell apart colours that look the same to us.

## deeper:smux

The AS7341 has only six converters for its ten channels, so it reads in two halves: F1 to F4 first, then F5 to F8. The library switches between them with a little switchboard inside the chip, the SMUX.
