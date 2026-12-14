<!-- Mission 111. Words only: the circuit and checks are in two-boards-talking.json. -->

## title

Two boards talking

## summary

One board sends messages down a wire, and another board acts on them.

## complete

Two boards just had a conversation down one wire. This is serial: one bit after another, at an agreed speed.

## step:add-led

Two boards are ready. The **Uno-style board** sends the character 1, waits half a second, then sends 0. The **Nano-style board** listens, and turns pin 13 on for 1 and off for 0. Select each board to read its Program.

First give the listener an LED. Add a **resistor** and an **LED**, wired from the Nano's **D13** to **GND**.

## step:link-boards

Now join the boards. A wire goes from the sender's **TX** pin (D1, "transmit") to the listener's **RX** pin (D0, "receive"). A second wire joins their **GND** pins, so both boards agree on what 0 V is.

## step:run-it

Press **Run**. Every half second a message crosses the wire, and the LED turns on or off.

## tip:run-it

Press **Run** and watch the LED on the breadboard.

## hint:led-not-wired

The resistor and LED must make one path: from the board pin, through the resistor and the LED, to **GND**. The LED's long leg (the anode) must face the pin.

## hint:keep-running

Keep it running for a little longer.

## hint:led-never-on

The LED never lit. Check TX goes to RX, not TX to TX, and that the grounds are joined.

## hint:led-never-off

The LED never went dark. Is it joined straight to a power pin instead?

## hint:boards-not-linked

Join the Uno-style board's **D1** (TX) to the Nano-style board's **D0** (RX). TX always goes to RX.

## hint:no-common-ground

Join a **GND** pin of one board to a **GND** pin of the other.

## deeper:bits

At 9600 baud, each bit lasts about 104 microseconds. Each character is sent as a start bit (low), 8 data bits, then a stop bit (high). Both boards must use the same speed, set by `Serial.begin(9600)`, or the listener reads nonsense.
