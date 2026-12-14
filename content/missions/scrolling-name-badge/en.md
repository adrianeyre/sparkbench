<!-- Mission 141. Words only: the circuit and checks are in scrolling-name-badge.json. -->

## title

Scrolling name badge on a matrix

## summary

Make a name badge for a maker fair: a name that scrolls across an 8×8 LED matrix.

## complete

Your badge scrolls. The matrix chip keeps all 64 dots lit, so the board only sends a new picture now and then.

## step:add-matrix

The board’s **Python** Program slides a name across the matrix. Select the board to read it, and put your own name in **NAME**.

Add the **MAX7219 LED matrix**. Wire **VCC** to **VBUS** (5 V) and **GND** to **GND**. Then **CLK** to **GP18**, **DIN** to **GP19** and **CS** to **GP17**.

## step:run-it

Press **Run**. The name slides in from the right, one column at a time.

## tip:run-it

Press **Run** and watch the matrix.

## hint:needs-matrix

Drag a **MAX7219 LED matrix** from the **Parts** drawer.

## hint:matrix-not-powered

The matrix needs **VCC** on **VBUS** (5 V) and **GND** on **GND**. Its 64 LEDs want more than 3.3 V.

## hint:matrix-not-wired

Check the three signal wires: **CLK** to **GP18**, **DIN** to **GP19** and **CS** to **GP17**.

## hint:matrix-dark

The matrix stays dark. Check **DIN** and **CLK** are not swapped. **Why isn’t it working?** can tell you more.

## deeper:scrolling

Scrolling is drawing the same text again, one dot further left each time. The Program clears the picture, draws the name at x, then takes 1 from x. Once the whole name has gone past, x starts again at the right.

## deeper:multiplexing

The MAX7219 lights one row of 8 dots at a time, very fast. Your eye blends the rows into one picture. That way 64 LEDs need only 16 wires from the chip, and 3 from the board.
