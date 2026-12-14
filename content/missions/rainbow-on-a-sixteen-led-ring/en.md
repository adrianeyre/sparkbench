<!-- Mission 298. Words only: the circuit and checks are in rainbow-on-a-sixteen-led-ring.json. -->

## title

Rainbow on a 16-LED ring

## summary

Turn a ring of 16 addressable LEDs into a rainbow that spins. One data wire sets the colour of every LED.

## complete

The rainbow turns. Each LED passes the data on to the next, so one wire reaches all sixteen. Any addressable LED part works the same: only the number of LEDs changes.

## step:add-ring

A USB supply feeds 5 V to the red rail, and the board takes its power from there. The board has a **C** Program that makes a rainbow. Select the board to read it.

Add the **16-LED ring**, with a **330 Ω resistor** from **D6** to its **DIN**. Add a **1000 µF capacitor** across the rails. Wire the ring’s **VCC** to **+** and **GND** to **−**.

## step:run-it

Press **Run**. All sixteen LEDs light, in every colour of the rainbow, and the colours turn round the ring.

## tip:run-it

Press **Run** and watch the ring.

## hint:needs-ring

Drag a **16-LED ring** from the **Parts** drawer.

## hint:ring-not-powered

The ring needs **VCC** on the red **+** rail and **GND** on the blue **−** rail.

## hint:needs-capacitor

Add a **1000 µF capacitor** across the rails: **+** to **+**, **−** to **−**.

## hint:ring-dark

The ring stays dark. Check the **330 Ω resistor** goes from **D6** to **DIN**, not to **DOUT**. Then press **Run**.

## deeper:hue

The Program picks a colour for each LED by its hue, a number from 0 to 255 that goes round the colour wheel. LED 0 gets the start number and each next LED gets 16 more. Each time round, the start number moves on a little, and the rainbow turns.
