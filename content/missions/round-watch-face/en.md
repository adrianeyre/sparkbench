<!-- Mission 158. Words only: the circuit and checks are in round-watch-face.json. -->

## title

Round watch face

## summary

Smartwatches have round screens. Wire the round GC9A01 TFT to the Pico-style board and show the time on it.

## complete

The watch shows the time. The panel is 240×240 pixels like a square one, but only the circle inside has glass: drawing in the corners does nothing you can see.

## step:add-screen

The board has a **Python** Program loaded. Select the board to read it.

Add the **round GC9A01 TFT**. Power: **VCC** to **3V3**, **GND** to **GND**. SPI: **SCL** to **GP18** and **SDA** to **GP19**. Then **CS** to **GP17**, **DC** to **GP20** and **RST** to **GP21**.

## step:run-it

Press **Run**: the time appears. To try **C**, choose it for the board above the code.

## tip:run-it

Press **Run** and look at the watch.

## hint:needs-screen

Drag the **round TFT (GC9A01)** from the **Parts** drawer.

## hint:screen-not-powered

Wire **VCC** to **3V3** and **GND** to **GND**.

## hint:screen-not-wired

Check the five signal wires: **SCL** to **GP18**, **SDA** to **GP19**, **CS** to **GP17**, **DC** to **GP20** and **RST** to **GP21**.

## hint:screen-blank

The screen stays dark. **SDA** is the SPI data in (MOSI), not I2C: it goes to **GP19**.

## deeper:sda-scl

The board prints **SCL** and **SDA** on its Pins, but this is SPI, not I2C: SCL is the SPI clock and SDA the data in. Many cheap screen boards label them this way.
