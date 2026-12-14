<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MAX4466 microphone module** is an electret microphone with a small amplifier whose gain you set with a trimmer, from 25× to 125× (the **Gain** Setting).

Its three Pins are OUT, GND and VCC (2.4–5.5 V). OUT rests at half the supply and swings up and down with the sound, as far as the supply rails. To measure how loud it is, read OUT on an analog Pin many times over about 50 ms and take the biggest minus the smallest reading: the peak-to-peak swing.

Set the **Sound level** (dB) and the **Pitch of the sound** during a Run. The simulator never uses your computer's microphone.
