<!-- Mission 200. Words only: the circuit and checks are in loudness-meter.json. -->

## title

How loud is the classroom?

## summary

Build a loudness meter. Wire a microphone board, then compare it with a bare microphone capsule that has no amplifier.

## complete

The meter hears the room. A microphone makes only a few millivolts. The board’s amplifier makes that big enough for an analog Pin to read. The bare capsule barely moves the reading.

## step:add-mic-board

The board has a **C** Program and a red LED on D13. Select the board to read it.

Add a microphone board: the **MAX4466** or the **MAX9814**. Wire its power to **5V** and **GND**, and its **OUT** to **A0**. Press **Run**, select the microphone and raise its **Sound level** to **90 dB**.

## step:add-capsule

A **2.2 kΩ resistor** joins **A1** to **5V**. Add the bare **electret microphone capsule**: its **+** leg to **A1** and its **−** leg to **GND**. Press **Run**, raise its **Sound level** to **90 dB** too, and compare the two swings.

## hint:needs-mic

Drag a **MAX4466 microphone module** or a **MAX9814 microphone module** from the **Parts** drawer.

## hint:mic-not-wired

Wire the microphone board’s **OUT** to **A0**, and its power to **5V** and **GND**.

## hint:too-quiet

Press **Run**, then select the microphone and raise its **Sound level** to 90 dB.

## hint:needs-capsule

Drag an **Electret microphone capsule** from the **Parts** drawer.

## hint:capsule-not-wired

The capsule’s **+** leg goes to **A1**, and its **−** leg to **GND**.

## hint:no-swing

Press **Run** and open the **Serial monitor**.

## deeper:agc

The MAX9814 has automatic gain: it turns itself down for loud sounds, so they never clip. The MAX4466 has a fixed gain you set with a tiny knob.

## deeper:decibels

Every 20 dB is ten times the sound pressure. A quiet room is about 40 dB, talking about 60 dB and a shout about 90 dB.
