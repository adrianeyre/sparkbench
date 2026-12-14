<!-- Mission 105. Words only: the circuit and checks are in uno-blink.json. -->

## title

Blink on the Uno-style board

## summary

Wire an LED to the Uno-style board and watch its Program make it blink.

## complete

Your LED blinks under the board's control. Every "thinking" gadget starts with this: a Program switching a pin on and off.

## step:add-led

The **Uno-style board** sits on the Bench behind the breadboard. Its Program is loaded already. Select the board to read it: it turns pin 13 on, waits half a second, turns it off, and waits again.

Put a **resistor** and an **LED** on the breadboard. The LED's long leg must share a column with the resistor. Press **Hint** to see where they go.

## step:wire-board

Now join them to the board. Run a wire from the resistor's free end to the board's **D13** socket, and one from the LED's short leg to a **GND** socket.

## step:run-blink

Press **Run**. The LED should flash on and off, once a second.

## tip:run-blink

Press **Run** and watch the LED for a second or two.

## hint:needs-resistor

Add a **resistor** from the Parts drawer. 220 Ω is a good value.

## hint:needs-led

Add an **LED** from the Parts drawer.

## hint:led-not-wired

The resistor and LED must make one path: from the board pin, through the resistor and the LED, to **GND**. The LED's long leg (the anode) must face the pin.

## hint:keep-running

Keep it running for a little longer.

## hint:led-never-on

The LED never lit. Check the wires go to the pins the Program uses.

## hint:led-never-off

The LED never went dark. Is it joined straight to a power pin instead?

## deeper:sockets

The Uno-style board has sockets, not pins, along its edges. A jumper wire's pin pushes into a socket, so the board never sits in the breadboard itself. Pin 13 also drives the small LED marked L on the board, so it blinks in step with yours.
