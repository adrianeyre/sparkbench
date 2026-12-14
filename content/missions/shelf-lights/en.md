<!-- Mission 161. Words only: the circuit and checks are in shelf-lights.json. -->

## title

APA102 shelf lights

## summary

Light a shelf with a short piece of APA102 strip. Unlike other addressable LEDs, these take a clock wire too, so the board can send their colours at any speed.

## complete

The shelf glows warm white. Each LED takes four bytes, brightness then blue, green and red, and passes the rest along the strip in time with the clock.

## step:add-strip

The board has a **Python** Program loaded. Select the board to read it.

Add the **APA102 LED strip** and set its **Number of LEDs** to **4**: a strip cuts between any two LEDs. Wire **5V** to **VBUS**, **GND** to **GND**, **CI** (clock) to **GP18** and **DI** (data) to **GP19**.

## step:run-it

Press **Run**: all four LEDs glow warm white.

## tip:run-it

Press **Run** and look at the strip.

## hint:needs-strip

Drag the **APA102 LED strip** from the **Parts** drawer.

## hint:strip-not-powered

Wire **5V** to **VBUS** and **GND** to **GND**.

## hint:strip-not-wired

Wire **CI** to **GP18** and **DI** to **GP19**.

## hint:strip-dark

The LEDs stay dark. Are **CI** and **DI** swapped? The clock must go to **GP18**.

## deeper:clock-wire

WS2812-style LEDs have one data wire and need its timing exact to a fraction of a microsecond. The APA102’s separate clock tells it when each bit is ready, so slow boards and Python can drive it too.
