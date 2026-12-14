<!-- Template. Words only: the Circuit is in bmp280-barometer.json. -->

## title

BMP280 barometer

## summary

A board reads air pressure and temperature from a BMP280 over I2C and works out its height. When the pressure falls below 1000 hPa, an LED warns of rain.

## run

Press **Run** and open the **Serial monitor**. Select the pressure sensor and lower its **Pressure** below 1000 hPa: the LED comes on and the height goes up.
