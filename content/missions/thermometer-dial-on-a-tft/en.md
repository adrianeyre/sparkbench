<!-- Mission 140. Words only: the circuit and checks are in thermometer-dial-on-a-tft.json. -->

## title

Thermometer dial on a TFT

## summary

A greenhouse needs a thermometer you can read from the door. Draw a dial with a needle on a colour TFT screen.

## complete

The greenhouse has its dial. The needle is just a line, worked out with sine and cosine and drawn again each time the reading changes.

## step:add-sensor

The board’s **Python** Program reads a **DHT22** every two seconds and draws a dial. Select the board to read it.

Add the **DHT22**. Wire **VCC** to **3V3**, **DATA** to **GP15** and **GND** to **GND**.

## step:add-tft

Add the **2.4" TFT**. It talks over **SPI**: **SCK** to **GP18**, **MOSI** to **GP19** and **CS** to **GP17**. Then **DC** to **GP20** and **RESET** to **GP21**. Power it from **3V3** on **VCC** and **LED**, and **GND** to **GND**.

## step:warm-up

Press **Run**. The needle points to 20 °C. The sun comes out: select the DHT22 and set its **Temperature** to **30**. Two seconds later the needle swings right.

## tip:warm-up

Press **Run**, then set the DHT22’s **Temperature** to 30.

## hint:sensor-not-wired

The DHT22 needs three wires: **VCC** to **3V3**, **DATA** to **GP15** and **GND** to **GND**.

## hint:tft-not-wired

Check the five signal wires: **SCK** to **GP18**, **MOSI** to **GP19**, **CS** to **GP17**, **DC** to **GP20** and **RESET** to **GP21**.

## hint:tft-not-powered

The TFT needs **VCC** on **3V3** and **GND** on **GND**.

## hint:not-warmer

The dial doesn’t show 30.0 C yet. Keep it running, set the DHT22’s **Temperature** to 30, and wait two seconds.

## deeper:sine-cosine

The needle turns through half a circle, π radians, from 0 °C to 40 °C. For an angle a, the tip is R × cos(a) across and R × sin(a) up from the middle. The screen’s y grows downwards, so the Program takes it away.

## deeper:rub-out

A TFT keeps every pixel it was given. To move the needle, the Program first draws the old needle again in black, then the new one in red. Clearing the whole screen would make it flicker.
