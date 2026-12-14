<!-- Mission 106. Words only: the circuit and checks are in nano-push-to-light.json. -->

## title

Push to light on the Nano-style board

## summary

A button tells the Nano-style board when to light an LED.

## complete

The board read the button and chose what to do. Inputs in, outputs out: that is the whole job of a microcontroller.

## step:add-led

The **Nano-style board** sits across the middle of the breadboard. Its Program is loaded. It lights pin 13 while pin 2 reads LOW.

Put a **resistor** and an **LED** on the left of the breadboard, then wire them from pin **D13** to **GND**. Press **Hint** to see where.

## step:add-button

Add a **push button** on the right. Wire one side to pin **D2** and the other side to **GND**.

## step:press

Press **Run**. Then press and hold the button. The LED should light while you hold it.

## tip:press

Press **Run**, then click and hold the button for a moment.

## step:let-go

Now let go of the button. The LED should go dark.

## tip:let-go

Let go of the button and watch the LED.

## hint:led-not-wired

The resistor and LED must make one path: from the board pin, through the resistor and the LED, to **GND**. The LED's long leg (the anode) must face the pin.

## hint:button-not-wired

One side of the button must join **D2**, and the other side must join **GND**. The legs on each side are joined inside the button.

## hint:led-dark

Hold the button down. If the LED stays dark, check the button joins D2 and GND.

## hint:led-still-lit

Let go of the button. The LED should go out.

## deeper:pull-up

`INPUT_PULLUP` turns on a resistor inside the chip that pulls pin 2 up to 5 V. So the pin reads HIGH on its own. The button joins it to GND, and then it reads LOW. That is why the Program lights the LED on LOW.
