<!-- Mission 126. Words only: the circuit and checks are in digispark-keyboard.json. -->

## title

The Digispark-style board types

## summary

The tiny board that plugs straight into USB can be a keyboard. Press a button and it types.

## complete

The board typed on the computer. It has no serial port at all: its USB is a keyboard, which is what makes the Digispark-style board different.

## step:add-button

The **Digispark-style board** sits on the Bench. Its Program types a line when pin **P0** reads LOW.

Add a **push button** to the breadboard. Wire one side to **P0** and the other side to **GND**.

## step:type

Press **Run** and open the **Computer** panel. Then press the button.

## tip:type

Press **Run**, open the Computer panel, then click the button.

## hint:button-not-wired

One side of the button must join **P0**, and the other side must join **GND**. The legs on each side are joined inside the button.

## hint:nothing-typed

Press the button while it runs. If nothing appears, check the button joins P0 and GND.

## deeper:usb-in-code

The ATtiny85 has no USB inside. The board's Program talks USB itself by switching P3 and P4 very fast, which is why those two pins are best left free. `DigiKeyboard.delay` waits while keeping that going.
