<!-- Template. Words only: the Circuit is in uv-meter.json. -->

## title

UV meter

## summary

A board reads a VEML6070 UV sensor over I2C with the Adafruit_VEML6070 library and prints the UV level once a second.

## run

Press **Run** and open the **Serial monitor**: it prints the UV light level. Select the UV sensor and raise **UV index**: the number goes up. The sensor board has no pull-up resistors of its own, so the two 4.7 kΩ resistors pull SDA and SCL up.
