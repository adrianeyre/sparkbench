<!-- Mission 95. Words only: the circuit and checks are in remote-volume-bar.json. -->

## title

Volume bar

## summary

A radio in the workshop has lost its volume display. Build a bar of three LEDs that the remote’s volume keys fill and empty.

## complete

The radio shows its volume again. Holding volume up sends repeat codes every 108 ms, and this Program counts each one, so the bar climbs while the key is held. A quick tap sends one message and moves it one step.

## step:add-receiver

Add the **IR receiver** with **OUT** to pin D2, **VCC** to the board’s 5V pin and **GND** to −. Press **Run**, then hold the remote’s **volume up** key: the bar fills to the red LED.

## step:turn-down

Too loud! Tap **volume down** once, quickly: the red LED goes out and the other two stay lit.

## tip:turn-down

Select the **IR remote** on the Bench and hold a key while the Circuit runs, or press its shortcut key (shown in each key’s tooltip).

## hint:needs-receiver

Drag an **IR receiver** from the **Parts** drawer onto the breadboard.

## hint:needs-remote

Keep the **IR remote** on the bench: you press its keys to send the codes. If you deleted it, drag a new one from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:receiver-out-not-on-d2

The receiver’s **OUT** leg must reach the board’s pin **D2**: that is where the Program listens.

## hint:receiver-vcc-not-on-5v

The receiver’s **VCC** leg needs the board’s **5V** pin, which powers it.

## hint:receiver-gnd-not-on-minus

The receiver’s **GND** leg must reach the blue − rail.

## hint:bar-not-full

The red LED is not lit yet. Select the remote and hold **volume up** for half a second while it runs.

## hint:still-loud

The red LED is still lit. Tap **volume down** on the remote.

## hint:too-quiet

The yellow LED went out too: the volume fell more than one step. Hold **volume up** again, then tap **volume down** more quickly.

## deeper:counting-repeats

The TV remote lamp ignored repeat codes; this Program counts them. A repeat code carries no key number, but the IRremote library fills in the last one, so each repeat moves the bar another step.
