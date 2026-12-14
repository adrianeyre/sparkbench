<!-- Mission 61. Words only: the circuit and checks are in read-the-remote-codes.json. -->

## title

Read the remote’s codes

## summary

A new TV box needs the codes its old remote sends. Clip the logic analyser onto an IR receiver and read each key’s code.

## complete

You read the codes straight off the wire. Each NEC message is four bytes: the address, its inverse, the command and its inverse. The power key sends command 0x45 and volume up sends 0x43, so the TV box can learn them.

## step:add-receiver

Add the **IR receiver** with **VCC** on +, **GND** on − and **OUT** on the pull-up resistor. Open the **Logic analyser** and place its **D0** probe on **OUT**. Press **Run**, then press the remote’s **power** key. The table lists four bytes; the command is 0x45.

## step:read-volume

Now press **volume up** on the remote. Find its command byte in the table: 0x43. Put cursor A on the start of the message and cursor B on its end: a whole NEC message takes about 68 ms.

## tip:read-volume

Select the **IR remote** on the Bench and press a key while the Circuit runs, or press its shortcut key (shown in each key’s tooltip).

## hint:needs-receiver

Drag an **IR receiver** from the **Parts** drawer onto the breadboard.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:receiver-vcc-not-on-plus

The receiver’s **VCC** leg needs the + rail, which powers it.

## hint:receiver-gnd-not-on-minus

The receiver’s **GND** leg must reach the blue − rail.

## hint:receiver-out-not-on-pull-up

The receiver’s **OUT** leg must meet the pull-up resistor, so OUT rests HIGH.

## hint:no-power-code

No power code yet. Press **Run**, select the remote and press **power**. Check that D0 is on OUT: the bytes show under the trace and in the table.

## hint:no-volume-code

No volume up code yet. Select the remote and press **volume up** while it runs.

## deeper:why-two-copies

NEC sends the address and the command twice: once as they are and once with every bit flipped. The receiver checks that each pair adds up to 0xFF, so a garbled message is thrown away instead of doing the wrong thing.

## deeper:bits-are-gaps

Zoom in on the trace. Every bit starts with a short LOW pulse; a short gap after it is a 0 and a long gap is a 1. Use the cursors to time them: about 0.56 ms and 1.69 ms.
