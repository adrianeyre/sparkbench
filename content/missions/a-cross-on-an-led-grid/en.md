<!-- Mission 300. Words only: the circuit and checks are in a-cross-on-an-led-grid.json. -->

## title

A cross on an LED grid

## summary

An 8×8 grid has 64 addressable LEDs. Draw a red and a blue diagonal that make a cross.

## complete

The cross is drawn. The 64 LEDs sit in one long chain that snakes back and forth, so every other row runs backwards. A small function in the Program turns an x and y into the LED’s place in the chain.

## step:add-grid

A USB supply feeds 5 V to the red rail. The board has a **C** Program that draws two diagonals. Select the board to read it.

Add the **8×8 LED grid**, with a **330 Ω resistor** from **D6** to its **DIN**. Add a **1000 µF capacitor** across the rails. Wire the grid’s **VCC** to **+** and **GND** to **−**.

## step:run-it

Press **Run**. A red diagonal and a blue diagonal cross in the middle. Sixteen LEDs are lit.

## tip:run-it

Press **Run** and watch the grid.

## hint:needs-grid

Drag an **8×8 LED grid** from the **Parts** drawer.

## hint:grid-not-powered

The grid needs **VCC** on the red **+** rail and **GND** on the blue **−** rail.

## hint:needs-capacitor

Add a **1000 µF capacitor** across the rails: **+** to **+**, **−** to **−**.

## hint:grid-dark

The grid is dark. Check the **330 Ω resistor** goes from **D6** to **DIN**, not to **DOUT**. Then press **Run**.

## deeper:snake

Wiring the chain as a snake saves long wires: the end of one row sits right next to the start of the next. The cost is in the Program. On odd rows the LED number goes from right to left, so the function counts back from the row’s end.
