<!-- Mission 118. Words only: the circuit and checks are in kitchen-scale-with-tare.json. -->

## title

Kitchen scale with tare

## summary

Build a kitchen scale: a load cell, an HX711 and the Uno-style board, with a button that sets the scale back to 0 g.

## complete

Your scale weighs and tares. Put a bowl on, press tare, and it weighs only what you add. Shop scales and kitchen scales work just like this.

## step:add-amp

The **Uno-style board** has a Program loaded. Select the board to read it. It reads an **HX711**, a chip made to measure a load cell.

Put the **HX711** across the middle of the breadboard. Wire **GND** to **GND**, **DT** to **D3**, **SCK** to **D2** and **VCC** to **5V**.

## step:add-cell

Now add the **load cell**. It stands on the Bench. Join its four wires to the HX711: **E+** to **E+**, **E−** to **E−**, **A−** to **A−** and **A+** to **A+**.

## step:weigh

Press **Run** and open the **Serial monitor**. The scale says **0 g**. Select the load cell and set its **Weight** to **500** g: the scale reads **500 g**.

## tip:weigh

Press **Run**, then set the load cell **Weight** to 500.

## step:add-button

A tare button sets the scale back to 0 g, so you can weigh what goes into a bowl. Add a **push button**. Wire one side to **D4** and the other side to **GND**.

## step:tare

Press **Run**. Set the **Weight** to **300** g, like an empty bowl. Then press and hold the button for a moment. The Serial monitor says **Tared.** and the scale reads **0 g** again.

## tip:tare

Press **Run**, set a **Weight**, then hold the button down for a second.

## hint:amp-not-wired

The HX711 needs four wires to the board: **GND** to **GND**, **DT** to **D3**, **SCK** to **D2** and **VCC** to **5V**. Check DT and SCK are not swapped.

## hint:cell-not-wired

Each load cell wire goes to the HX711 pad with the same name: **E+**, **E−**, **A−** and **A+**. Two swapped wires give a reading that makes no sense.

## hint:no-weight

The scale has not read 500 g yet. Keep it running, and set the load cell **Weight** to exactly 500. If it reads 0, open **Why isn’t it working?**.

## hint:button-not-wired

One side of the button goes to **D4** and the other side to **GND**. Pressing it joins D4 to ground.

## hint:not-tared

The board has not tared yet. Hold the button down for about a second while it runs: it checks the button between readings.

## deeper:bridge

A load cell is a metal bar with four strain gauges glued on. Weight bends the bar a tiny amount: two gauges stretch and two squash. They make a bridge, so the output is the small difference between two halves. At 5 kg it is only about 5 mV.

## deeper:tare

The HX711 turns that tiny voltage into a number. `tare()` takes ten readings and keeps their average as the new zero. `get_units()` takes the zero away and divides by the scale: 429.5 counts for each gram.
