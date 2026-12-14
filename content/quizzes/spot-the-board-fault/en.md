## title

Spot the board fault

## summary

Each board lights an LED from its own 3.3 V or 5 V pin. Find what is wrong.

## question:uno-led-backwards

An Uno-style board feeds an LED from its 5V pin. The LED stays dark. Why?

## hint:uno-led-backwards

Check which way round the LED sits.

## explain:uno-led-backwards

An LED only passes current one way. Its long leg (the anode) must face the 5V pin. Turn it round and it lights.

## question:pico-w-loose-resistor

A Pico W-style board feeds an LED from its 3V3 pin. The LED stays dark. What is wrong?

## hint:pico-w-loose-resistor

Look at where the resistor’s legs go.

## explain:pico-w-loose-resistor

One leg of the resistor is in a column of its own, so it joins nothing. With a gap in the loop no current flows. Push the leg into the same column as the 3V3 pin’s Wire.

## question:esp32-s3-tiny-resistor

An ESP32-S3-style board feeds a green LED from its 3V3 pin through a tiny resistor. What goes wrong?

## hint:esp32-s3-tiny-resistor

How much resistance does the LED have to limit its current?

## explain:esp32-s3-tiny-resistor

A resistor of 1 Ω does almost nothing to limit the current. The LED takes far more than it can stand, and it burns out. A few hundred ohms keeps it safe.

## question:nodemcu-led-short

A NodeMCU-style board feeds an LED from its 3V3 pin. The LED stays dark. What is wrong?

## hint:nodemcu-led-short

Look at the LED’s legs.

## explain:nodemcu-led-short

The LED’s short leg is in a column of its own, so it joins nothing and the loop is broken. Push it into the same column as the board’s GND Wire.
