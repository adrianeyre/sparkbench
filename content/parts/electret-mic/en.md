<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

An **electret microphone capsule** is the tiny round microphone inside many gadgets. A permanently charged diaphragm sits over a JFET transistor whose drain is the + lead; the − lead is joined to the metal can.

It needs a bias resistor, about 2.2 kΩ, from + to the supply. Then + sits a little below the supply and wobbles a few millivolts with the sound: far too little for an analog Pin, so it needs an amplifier, such as a transistor stage or an op-amp, through a capacitor. Wired the wrong way round, the JFET is damaged.

Set the **Sound level** (dB) and the **Pitch of the sound** during a Run.
