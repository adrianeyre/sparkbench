<!-- Mission 317. Words only: the circuit and checks are in post-a-knob-reading-from-an-esp32-s3.json. -->

## title

Post a knob reading from an ESP32-S3

## summary

An ESP32-S3-style board can join Wi-Fi. Wire a knob to pin IO4 and the board posts its reading to a pretend server.

## complete

Your board joined the pretend Wi-Fi and posted the knob’s reading. The knob is a voltage divider: its middle leg gives a voltage between 0 V and 3.3 V, and the board’s ADC turns that into a number. The RGB LED on the board shows green when a POST works. Nothing leaves your browser.

## step:add-knob

The **ESP32-S3-style board** is on the Bench with its Program loaded. Add a **potentiometer** (a knob). One outer leg goes to the board’s **3V3** pin and the other to its **GND** pin. Its middle leg goes to pin **IO4**. Press **Hint** to see where.

## step:run

Press **Run** and open the **Network monitor**. Wait a few seconds. Each POST carries the knob’s reading.

## tip:run

Press **Run**, then open the **Network monitor** and wait a few seconds.

## hint:needs-knob

Drag a **potentiometer** from the **Parts** drawer.

## hint:knob-not-on-io4

The knob’s middle leg must share a column with the board’s **IO4** pin.

## hint:knob-not-on-3v3

One outer leg of the knob must share a column with the board’s **3V3** pin.

## hint:knob-not-on-gnd

The other outer leg must share a column with the board’s **GND** pin.

## hint:no-post

Press **Run** and wait a few seconds. The board must join Wi-Fi first.

## deeper:adc-reading

The ESP32-S3 has a 12-bit ADC, so it reads 0 to 4095. With the knob in the middle, IO4 sits at about 1.65 V, so the reading is about half of 4095. Turn the knob and the next POST shows a new number.
