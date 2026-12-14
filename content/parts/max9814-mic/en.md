<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MAX9814 microphone module** is a microphone with automatic gain control (AGC): it turns its own gain down for loud sounds and up for quiet ones, so the output stays about the same size. That suits recording voices, but makes it poor at telling loud from quiet.

Its Pins are AR, OUT, GAIN, VDD (2.7–5.5 V) and GND. OUT rests at 1.25 V and swings at most about 1 V either way. GAIN sets the most gain: left open 60 dB, to GND 50 dB, to VDD 40 dB. AR sets how fast the gain changes; leave it open.

Set the **Sound level** (dB) and the **Pitch of the sound** during a Run; read OUT on an analog Pin as for the MAX4466.
