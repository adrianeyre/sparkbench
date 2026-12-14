<!-- Mission 159. Words only: the circuit and checks are in name-badge-tft.json. -->

## title

Colour name badge

## summary

Make a name badge for a conference with the 240×240 ST7789 TFT. It has no chip select Pin, so it needs one wire fewer.

## complete

Your badge shows your name. With no CS Pin, the TFT listens to every byte on the bus, so it must be the only SPI device there; it uses SPI mode 3 to tell the start of each byte.

## step:add-screen

The board has a **Python** Program loaded. Select the board to read it, and put your own name in **NAME**.

Add the **ST7789 TFT**. **VCC** to **3V3**, **GND** to **GND**, **SCL** to **GP18**, **SDA** to **GP19**, **DC** to **GP20** and **RES** to **GP21**. Leave **BLK** unwired: it turns the backlight on by itself.

## step:run-it

Press **Run**: the badge says hello.

## tip:run-it

Press **Run** and look at the badge.

## hint:needs-screen

Drag the **ST7789 TFT** from the **Parts** drawer.

## hint:screen-not-powered

Wire **VCC** to **3V3** and **GND** to **GND**.

## hint:screen-not-wired

Check the four signal wires: **SCL** to **GP18**, **SDA** to **GP19**, **DC** to **GP20** and **RES** to **GP21**.

## hint:screen-blank

Nothing shows. Check **SDA** is on **GP19** and **SCL** on **GP18**.

## deeper:ips

This is an IPS panel: its colours stay true when you look from the side. IPS panels show colours inverted unless told not to, which the library does for you.
