<!-- Mission 94. Words only: the circuit and checks are in tv-remote-lamp.json. -->

## title

TV remote lamp

## summary

Your gran’s old TV is gone, but its remote still works. Teach a lamp to change colour when she presses 1, 2 or 3 from her armchair.

## complete

Gran can change the lamp from her chair. Each key press sends a burst of invisible infrared light, coded with NEC. The receiver turns it back into a signal on D2, and the Program reads the key’s number and picks the colour.

## step:add-receiver

The lamp’s board already has its Program and an RGB LED. It needs ears. Add the **IR receiver** with **OUT** to pin D2, **VCC** to the board’s 5V pin and **GND** to −. Press **Run**, then press **1** on the remote: the lamp glows red.

## step:pick-blue

Gran wants it calmer for the evening. Press **3** on the remote: the lamp turns blue.

## step:see-the-code

What does the remote actually send? Open the **Logic analyser**, place its **D0** probe on the receiver’s **OUT** leg, and press **2**: the lamp turns green. The analyser’s NEC decoder labels the message over the trace and lists it in a table: address **0x00**, command **0x18**.

## step:lamp-off

Bedtime. Press the remote’s **power** key: the lamp goes out.

## tip:pick-blue

Select the **IR remote** on the Bench and hold a key while the Circuit runs, or press its shortcut key (shown in each key’s tooltip).

## tip:see-the-code

Select the **IR remote** on the Bench and hold a key while the Circuit runs, or press its shortcut key (shown in each key’s tooltip).

## tip:lamp-off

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

## hint:lamp-not-red

The lamp is not red yet. Press **Run**, select the remote and press **1**. If nothing happens, check the receiver’s three legs.

## hint:lamp-not-blue

The lamp is not blue yet. Select the remote and press **3** while it runs.

## hint:still-red

Red is still on. The Program turns red off when it hears key 3: press **3** on the remote.

## hint:no-code-seen

No NEC message with command 0x18 has been decoded yet. Press **Run**, select the remote and press **2**.

## hint:lamp-still-on

Some colour is still lit. Press the remote’s **power** key while it runs.

## deeper:a-coded-flash

A remote flashes its infrared LED about 38,000 times a second, in bursts. The receiver only hears light flashing at that rate, so sunlight and lamps don’t confuse it. The lengths of the gaps between bursts spell out an address and a command: NEC uses 32 bits for each key press.

## deeper:repeat-codes

Hold a key down and the remote sends a short repeat code every 108 ms instead of the whole message. The lamp’s Program ignores repeats, so holding **1** doesn’t flicker it.

## deeper:reading-the-bus

A logic analyser shows lines as HIGH or LOW over time and reads the bytes on them. The receiver’s OUT is LOW during each burst of light: a long leader, then 32 short marks whose gaps are short for a 0 and long for a 1. The second byte is the first one inverted, and the fourth the third, so a receiver can tell a garbled message from a good one.
