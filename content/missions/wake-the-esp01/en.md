<!-- Mission 167. Words only: the circuit and checks are in wake-the-esp01.json. -->

## title

Wake the ESP-01

## summary

The tiny ESP-01 module has Wi-Fi but no helpers on board. It won’t even start until you pull its CH_PD Pin up to 3.3 V.

## complete

The ESP-01 is awake and on the pretend network. CH_PD is “chip power down”: LOW keeps the chip off, so the bare module needs a pull-up that bigger boards have built in.

## step:add-pullup

The **ESP-01-style module** has a **C** Program that posts to the pretend network. Select it to read it.

Add a **10 kΩ resistor** from **VCC** to **CH_PD**.

## step:run-it

Press **Run** and open the **Network monitor**. After a few seconds the module posts to **/hello**, and its blue LED flashes.

## tip:run-it

Press **Run** and wait for the module to join the network.

## hint:needs-resistor

Drag a **resistor** from the **Parts** drawer and set it to **10 kΩ**.

## hint:chip-off

**CH_PD** is not at 3.3 V yet. Wire the resistor from the module’s **VCC** Pin to its **CH_PD** Pin.

## hint:no-post

Nothing reached the server. Is **CH_PD** pulled up? Wait for a few seconds of the Run: joining Wi-Fi takes 2 s.

## deeper:two-by-four

The ESP-01 has 8 Pins in two rows of four. The rows are too close for a breadboard, so it sits on the Bench and wires reach it. Only four Pins are GPIO: 0, 1 (TX), 2 and 3 (RX).

## deeper:no-regulator

There is no regulator and no USB socket. Give it 3.3 V only: 5 V on **VCC** damages it.
