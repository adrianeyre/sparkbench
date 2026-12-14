<!-- Mission 153. Words only: the circuit and checks are in common-anode-scale.json. -->

## title

Common-anode kitchen scale

## summary

A kitchen scale’s readout uses a common-anode display: the same twelve Pins, but every LED faces the other way. Wire it, and see what the Program does differently.

## complete

The scale reads 2.500. On a common-anode display a digit lights when its common Pin is HIGH and a segment when its Pin is LOW: the opposite of common cathode.

## step:add-display

The board’s Program is written for a **common-anode** display. Select the board to read it: segments are **LOW** to light.

Add the **common-anode 4-digit display**. Wire **D1** to **A0**, **D2** to **A1**, **D3** to **A2** and **D4** to **A3**.

## step:add-resistors

Each segment needs its own **680 Ω resistor**: one from each of **D2**–**D9** to the segments **A**, **B**, **C**, **D**, **E**, **F**, **G** and **DP**, in that order. One resistor on a digit’s common Pin would not do: the more segments lit, the dimmer each would be.

## step:run-it

Press **Run**: 2.500. In the Program, the digit’s common Pin goes **HIGH** to light it. Change **HIGH** to **LOW** there and Run: every LED is now backwards, and nothing lights.

## tip:run-it

Press **Run** and look at the display.

## hint:needs-display

Drag the **common-anode 4-digit display** from the **Parts** drawer.

## hint:digit-not-wired

Each digit’s common Pin goes to its own board Pin: **D1** to **A0**, **D2** to **A1**, **D3** to **A2** and **D4** to **A3**.

## hint:needs-resistors

Add eight **resistors**, one for each segment.

## hint:segment-not-wired

Each segment Pin needs a resistor to its own board Pin: **A** from **D2**, **B** from **D3**, and so on to **DP** from **D9**.

## hint:digits-dark

Nothing lights. Check that you used the display the Program is written for: common cathode and common anode need opposite levels.

## deeper:family

Common cathode and common anode are one Family: the same shape and Pins, with every LED turned round. A Program for one shows nothing on the other, so check which you have before you wire it.

## deeper:why-anode

Common anode suits drivers that are better at pulling down than pushing up, such as transistor arrays and many shift registers.
