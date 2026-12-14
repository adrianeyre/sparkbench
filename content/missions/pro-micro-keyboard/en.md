<!-- Mission 122. Words only: the circuit and checks are in pro-micro-keyboard.json. -->

## title

The Pro Micro-style board types

## summary

A board whose chip speaks USB can be a keyboard. Press a button and it types.

## complete

The board typed into the computer as if it were a keyboard. Its ATmega32U4 chip has USB built in, which is what makes the Pro Micro-style board different.

## step:add-button

The **Pro Micro-style board** sits across the middle of the breadboard. Its Program types a line each time pin **2** reads LOW.

Add a **push button**. Wire one side to pin **D2** and the other side to **GND**.

## step:type

Press **Run** and open the **Computer** panel. Then press the button. The board types a line into the text box.

## tip:type

Press **Run**, open the Computer panel, then click the button.

## hint:button-not-wired

One side of the button must join **D2**, and the other side must join **GND**. The legs on each side are joined inside the button.

## hint:nothing-typed

Press the button while it runs. If nothing appears, check the button joins D2 and GND.

## deeper:hid

A keyboard tells the computer which keys are down using USB HID, a set of rules every computer knows. The Keyboard library sends those same messages, so no driver is needed.
