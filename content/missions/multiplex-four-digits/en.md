<!-- Mission 152. Words only: the circuit and checks are in multiplex-four-digits.json. -->

## title

Multiplex four digits

## summary

Show pi to four figures on a bare 4-digit display. It has only twelve Pins for 32 segments, so the board must light one digit at a time.

## complete

Pi glows on all four digits, yet only one is ever lit. Each shows for 3 ms in turn, and your eye blends them: that’s multiplexing, and every digital clock does it.

## step:add-display

The board’s Program is loaded. Select the board to read it.

Add the **common-cathode 4-digit display**. Wire each digit’s common Pin to the board: **D1** to **A0**, **D2** to **A1**, **D3** to **A2** and **D4** to **A3**.

## step:add-resistors

Each segment needs its own **680 Ω resistor**: one from each of **D2**–**D9** to the segments **A**, **B**, **C**, **D**, **E**, **F**, **G** and **DP**, in that order. One resistor on a digit’s common Pin would not do: the more segments lit, the dimmer each would be.

## step:run-it

Press **Run**: 3.141. Change **delay(3)** to **delay(300)** in the Program and Run again: now you can watch the digits take turns.

## tip:run-it

Press **Run** and look at the display.

## hint:needs-display

Drag the **common-cathode 4-digit display** from the **Parts** drawer.

## hint:digit-not-wired

Each digit’s common Pin goes to its own board Pin: **D1** to **A0**, **D2** to **A1**, **D3** to **A2** and **D4** to **A3**.

## hint:needs-resistors

Add eight **resistors**, one for each segment.

## hint:segment-not-wired

Each segment Pin needs a resistor to its own board Pin: **A** from **D2**, **B** from **D3**, and so on to **DP** from **D9**.

## hint:digits-dark

Nothing lights. Check that you used the display the Program is written for: common cathode and common anode need opposite levels.

## deeper:twelve-pins

Four digits of eight LEDs would need 33 Pins wired one each. Multiplexed, all the **a** segments share one Pin, all the **b** segments another, and each digit has one common Pin: 8 + 4 = 12.

## deeper:persistence-of-vision

Your eye holds a picture for about a twentieth of a second. Each digit comes round every 12 ms, so it never looks dark, just a quarter as bright as if it were lit all the time.
