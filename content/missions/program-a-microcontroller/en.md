<!-- Mission 10. Words only: the circuit and checks are in program-a-microcontroller.json. -->

## title

Program a microcontroller

## summary

Make an LED blink with code, then use a button to control it.

## complete

You wrote code that reads a button and drives an LED. That is how almost every gadget works: a small computer reads inputs and switches outputs.

## step:wire-led

A microcontroller board is a tiny computer. Its pins can switch things on and off.

Put the **Nano-style board** on the breadboard. Then use wires to join pin **D13** to the resistor, and the LED's short leg to **GND**. Press **Hint** to see where they could go.

## step:run-blink

A new board already has a program called **Blink**. Select the board to see its code.

Press **Run**. The LED should flash on and off. If you used a pin other than D13, change `LED_BUILTIN` in the code to your pin's number, such as `8`.

## tip:run-blink

Press **Run** and watch the LED. If it stays dark, check that the code uses the same pin number as your wire.

## step:add-button

Now add a **push button**. Join one side of it to a digital pin, such as **D2**, and the other side to **GND**.

## step:button-controls-led

Change the program so the button controls the LED. In `setup()`, add `pinMode(2, INPUT_PULLUP);`. In `loop()`, use `digitalRead(2)` to check the button: it is `LOW` while the button is pressed.

Press **Run**, then press and hold the button for two seconds. The LED should stay lit while you hold it.

## tip:button-controls-led

Try this `loop()`: `if (digitalRead(2) == LOW) { digitalWrite(13, HIGH); } else { digitalWrite(13, LOW); }`. Remove the old `delay` lines. Then press **Run** and hold the button down.

## hint:needs-board

You need the **Nano-style board**. Find it in the **Parts** drawer under **Microcontrollers** and put it on the breadboard.

## hint:led-not-wired

The LED and resistor must make one path: from a digital pin, through the resistor and the LED, to **GND**. The LED's long leg (the anode) must face the pin. Check that each wire shares a column with the right leg.

## hint:led-current

The current through the LED isn't in the safe range yet.

## hint:led-dark

No current is flowing through the LED right now. Is the program running, and does it use the same pin as your wire?

## hint:led-too-bright

Too much current is flowing. Use a bigger resistor, such as 220 Ω or 470 Ω.

## hint:needs-button

Add a **push button** from the Parts drawer.

## hint:button-not-wired

One side of the button must join a digital pin, and the other side must join **GND**. The button's legs on each side are joined inside it.

## hint:hold-button

Press and hold the button for two seconds. The LED should stay lit the whole time.

## hint:led-off-while-held

The LED went dark while the button was held. Check that your code turns the LED on when `digitalRead` gives `LOW`, and that it doesn't still blink with `delay`.

## deeper:how-a-pin-drives

When the code says `digitalWrite(13, HIGH)`, a switch inside the chip joins pin 13 to 5 V. `LOW` joins it to 0 V instead. Each pin can give about 20 mA safely, which is enough for one LED with a resistor. More than 40 mA can damage the pin.

## deeper:pull-up

A pin that isn't joined to anything "floats": it might read HIGH or LOW at random. `INPUT_PULLUP` turns on a resistor inside the chip that pulls the pin up to 5 V. So the pin reads `HIGH`, until the button joins it to GND and it reads `LOW`.
