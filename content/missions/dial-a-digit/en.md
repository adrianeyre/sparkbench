<!-- Mission 389. Words only: the circuit and checks are in dial-a-digit.json. -->

## title

Dial the secret digit

## summary

A safe opens when its thumbwheel shows the secret digit. Wire the thumbwheel to the board, then dial 7.

## complete

The safe is open. The thumbwheel gives its digit as four bits, worth 1, 2, 4 and 8. For 7, bits 1, 2 and 4 join their Pins to C, so they read LOW. The board adds up their values: 1 + 2 + 4 = 7.

## step:add-wheel

Add the **BCD thumbwheel switch**. Wire **C** to −, and bits **1**, **2**, **4** and **8** to pins D2, D3, D4 and D5. Press **Run**: it shows 0, so the LED stays off.

## step:dial-seven

Click + on the thumbwheel until it shows **7**. The LED lights: the safe is open.

## tip:dial-seven

Click + on the thumbwheel, or set its **Digit** in the Settings panel.

## hint:needs-wheel

Drag a **BCD thumbwheel switch** from the **Parts** drawer onto the breadboard.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:common-not-on-minus

The thumbwheel’s **C** must reach the blue − rail.

## hint:bit1-not-on-d2

Bit **1** must reach pin **D2**.

## hint:bit2-not-on-d3

Bit **2** must reach pin **D3**.

## hint:bit4-not-on-d4

Bit **4** must reach pin **D4**.

## hint:bit8-not-on-d5

Bit **8** must reach pin **D5**.

## hint:safe-shut

The LED is off. Dial **7** while it runs. If it still stays off, check each bit is on the right Pin.

## deeper:bcd

**BCD** means binary-coded decimal: each decimal digit gets its own four bits. Two thumbwheels side by side give 00 to 99, with four Pins each.
