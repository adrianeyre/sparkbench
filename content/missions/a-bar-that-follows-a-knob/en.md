<!-- Mission 299. Words only: the circuit and checks are in a-bar-that-follows-a-knob.json. -->

## title

A bar that follows a knob

## summary

A strip of 8 addressable LEDs makes a bar graph. The further you turn the knob, the more LEDs light.

## complete

The bar follows the knob. The strip is a long chain of LEDs on one data wire. Longer strips work the same way, but they need much more current from the supply.

## step:add-strip

A USB supply feeds 5 V to the red rail, and a knob is already wired to **A0**. The board has a **C** Program that lights a bar. Select the board to read it.

Add the **LED strip**, with a **330 Ω resistor** from **D6** to its **DIN**. Add a **1000 µF capacitor** across the rails. Wire the strip’s **VCC** to **+** and **GND** to **−**.

## step:turn-it

Press **Run**. With the knob in the middle, about half the LEDs light in a green bar. Turn the knob up and down: the bar grows and shrinks.

## tip:turn-it

Press **Run**, then turn the knob.

## hint:needs-strip

Drag an **LED strip** from the **Parts** drawer.

## hint:strip-not-powered

The strip needs **VCC** on the red **+** rail and **GND** on the blue **−** rail.

## hint:needs-capacitor

Add a **1000 µF capacitor** across the rails: **+** to **+**, **−** to **−**.

## hint:strip-dark

Too few LEDs are lit. Check the knob’s middle pin goes to **A0**. Check the **330 Ω resistor** goes from **D6** to **DIN**, not to **DOUT**.

## deeper:current

Each LED can take about 60 mA at full white. Eight LEDs could take nearly half an amp, and a 60-LED strip could take 3.6 A. The Program sets a low brightness, and long strips need their own power supply, not the board.
