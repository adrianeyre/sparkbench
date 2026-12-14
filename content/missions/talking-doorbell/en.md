<!-- Mission 184. Words only: the circuit and checks are in talking-doorbell.json. -->

## title

Talking doorbell

## summary

Make a doorbell that speaks. An ISD1820 voice recorder keeps a short message, and the board plays it each time someone presses the bell.

## complete

Your doorbell talks. The ISD1820 stores the sound in its own memory, so the board only has to give it a short pulse on PLAYE to hear the message again.

## step:add-recorder

The board’s Program records a message, then plays it when the doorbell is pressed. Select the board to read it.

Add the **ISD1820** voice recorder. Power it: **VCC** to **5V** and **GND** to **GND**. Then **REC** to **D3** and **PLAYE** to **D4**. Press **Run**: the board records for 2 seconds, then says “Ready”.

## step:add-bell

Add a **push button** for the doorbell: one leg to **D2**, the other to **GND**. **Run**, wait for “Ready”, then press it: the recorder plays its message.

## hint:needs-recorder

Drag an **ISD1820** from the **Parts** drawer (it is with the sound parts).

## hint:recorder-not-powered

Wire the recorder’s **VCC** to **5V** and its **GND** to **GND**.

## hint:rec-not-wired

The board holds **REC** HIGH to record: wire **REC** to **D3**, the Pin the Program uses.

## hint:playe-not-wired

A short pulse on **PLAYE** plays the message: wire **PLAYE** to **D4**.

## hint:not-ready

Press **Run** and wait a little over 2 seconds: the board says “Ready” when it has recorded.

## hint:bell-not-wired

The button goes between **D2** and **GND**. The Program turns on D2’s pull-up, so a press reads LOW.

## hint:no-ding

Wait for “Ready”, then press the button. If nothing happens, check the button is on **D2** and **GND**.

## deeper:how-it-records

The ISD1820 keeps sound as tiny charges in memory cells, a little like a camera keeps light. It holds up to 10 seconds, and it keeps the message when the power goes off.

## deeper:edge-or-level

**PLAYE** is edge-triggered: one short pulse plays the whole message. **PLAYL** is level-triggered: it plays only while you hold it HIGH.
