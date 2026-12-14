<!-- Mission 201. Words only: the circuit and checks are in i2s-sound-meter.json. -->

## title

Digital sound meter

## summary

Wire an INMP441 digital microphone to the Pico over I2S. It sends numbers, not a voltage, so nothing is lost on the way.

## complete

The digital microphone works. Its own chip measures the sound 16,000 times a second and sends each sample as a number, one bit at a time, in step with the board’s clock.

## step:add-mic

The **Pico-style board** has a **Python** Program and a red LED on GP15. Select the board to read the Program.

Add the **INMP441 I2S microphone**. Wire **VDD** to **3V3** and **GND** and **L/R** to **GND**. Then **SCK** to **GP16**, **WS** to **GP17** and **SD** to **GP18**. Press **Run** and raise its **Sound level** to **100 dB**.

## step:quiet-room

Now make the room quiet: set the microphone’s **Sound level** to **50 dB**. The peaks shrink and the LED goes out.

## tip:quiet-room

Select the microphone and lower its **Sound level**.

## hint:needs-mic

Drag an **INMP441 I2S microphone** from the **Parts** drawer.

## hint:mic-not-powered

Wire the microphone’s **VDD** to **3V3**. 5 V would damage it.

## hint:mic-not-wired

Wire **SCK** to **GP16**, **WS** to **GP17** and **SD** to **GP18**. If SCK and WS are swapped, no samples come.

## hint:too-quiet

Press **Run**, then select the microphone and raise its **Sound level**.

## hint:still-loud

Select the microphone and lower its **Sound level** to 50 dB.

## deeper:left-right

Two INMP441s can share the same three wires for stereo. The L/R Pin picks the slot: to GND it sends on the left, to 3V3 on the right.
