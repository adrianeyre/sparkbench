<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

An **IR remote** is a small handheld remote control with 21 keys. A coin cell inside powers it, and an infrared LED at its tip sends the light. It sits on the Bench beside the breadboard, with nothing to wire.

Hold a key during a Run and the remote sends that key's **IR message** in the NEC code. The message carries the remote's **Address** Setting (0 unless you change it) and the key's command. Keep holding and it sends a short repeat code every 108 ms, until you let go. Every IR receiver that is not covered hears it.

You can click or tap the keys, or use the keyboard while the remote is selected. The digits are 0 to 9, and the other keys have letters: hover over a key to see its shortcut.

Each key sends its own command number, the same as a common kit remote. Power is 0x45, Mode 0x46 and Mute 0x47. Volume down is 0x44, Up 0x40 and Volume up 0x43. Left is 0x07, OK 0x15 and Right 0x09. Down is 0x19 and Back 0x0D. The digits are 0 = 0x16, 1 = 0x0C, 2 = 0x18, 3 = 0x5E, 4 = 0x08, 5 = 0x1C, 6 = 0x5A, 7 = 0x42, 8 = 0x52 and 9 = 0x4A.

Use it to pick colours on a lamp, steer a robot or move through a menu on a screen.
