## title

What a board pin gives

## summary

Each board has a power pin at a set voltage. Work out what it gives an LED.

## question:uno-5v-current

An Uno-style board’s 5V pin feeds a 330 Ω resistor and a red LED, which drops about 2 V. What current flows?

## explain:uno-5v-current

The resistor takes 5 V − 2 V = 3 V. Then 3 V ÷ 330 Ω ≈ 9 mA.

## question:mega-5v-pin

A Mega-style board’s 5V pin feeds a 330 Ω resistor and an LED. What voltage is on the 5V pin?

## explain:mega-5v-pin

The board’s regulator holds the pin at 5 V. The LED takes a little current, but the regulator is strong enough that the voltage stays at 5 V.

## question:pico-w-3v3-current

A Pico W-style board’s 3V3 pin feeds a 220 Ω resistor and a red LED, which drops about 1.7 V. What current flows?

## explain:pico-w-3v3-current

The resistor takes 3.3 V − 1.7 V = 1.6 V. Then 1.6 V ÷ 220 Ω ≈ 7 mA.

## question:esp32-s3-3v3-pin

An ESP32-S3-style board’s 3V3 pin feeds a 220 Ω resistor and an LED. What voltage is on the 3V3 pin?

## explain:esp32-s3-3v3-pin

This board runs at 3.3 V, not 5 V. Its regulator holds the 3V3 pin at 3.3 V while the LED glows.

## question:esp32-3v3-current

An ESP32-style board’s 3V3 pin feeds a 100 Ω resistor and a red LED, which drops about 1.8 V. What current flows?

## explain:esp32-3v3-current

The resistor takes 3.3 V − 1.8 V = 1.5 V. Then 1.5 V ÷ 100 Ω = 15 mA.

## question:pro-mini-adapter-vcc

A Pro Mini-style board has no USB socket, so a USB-serial adapter (its jumper on 5 V) plugs into its VCC and GND pins. The board’s VCC pin also feeds a 330 Ω resistor and a red LED. What voltage is on the VCC pin?

## explain:pro-mini-adapter-vcc

The adapter turns the computer’s USB into the board’s power and its Serial. Its VCC pin passes on the USB’s 5 V, so the board’s VCC sits at about 5 V while the LED glows. The board leaves the USB chip off to stay small, and you plug the adapter in when you need it.
