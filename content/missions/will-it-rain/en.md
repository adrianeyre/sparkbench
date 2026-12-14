<!-- Mission 322. Words only: the circuit and checks are in will-it-rain.json. -->

## title

Will it rain?

## summary

Air pressure falls before rain. Wire a BMP280 barometer to a board and light a blue LED when the pressure drops below 1000 hPa.

## complete

Your barometer works. The BMP280 measures air pressure and temperature, and the board reads them over I2C. Falling pressure is the oldest weather forecast there is.

## step:add-sensor

Add a **BMP280** pressure sensor. It is a 3.3 V part, so its **VCC** goes to the board’s **3V3** Pin, not 5V. Its **GND** goes by the black wire, **SDA** to **A4** and **SCL** to **A5**.

## step:storm-coming

Press **Run** and open the **Serial monitor**. It prints the pressure, about 1013 hPa. Select the sensor and lower its **Pressure** to 990 hPa. Rain is coming, so the LED lights.

## tip:storm-coming

Press **Run**, then select the sensor and lower its **Pressure**.

## hint:needs-sensor

Drag a **BMP280** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vcc-not-on-3v3

The BMP280’s **VCC** must share a column with the board’s **3V3** Pin. 5 V would damage it.

## hint:gnd-not-to-minus

The BMP280’s **GND** must share a column with the black wire.

## hint:sda-not-on-a4

The BMP280’s **SDA** must share a column with the board’s **A4** Pin.

## hint:scl-not-on-a5

The BMP280’s **SCL** must share a column with the board’s **A5** Pin.

## hint:no-reading

The board has printed no pressure. Check that **SDA** and **SCL** are not swapped, then press **Run**.

## hint:led-lit

The LED current is not right yet.

## hint:still-fair

The LED is dark. Select the sensor and lower its **Pressure** below 1000 hPa while the Circuit runs.

## deeper:pressure-and-height

Air pressure also falls as you climb: about 12 hPa for every 100 m near the ground. That is how the Program works out its height. A drone or a fitness watch uses the same trick to tell which floor you are on.

## deeper:bmp-or-bme

The BMP280 measures pressure and temperature. The BME280 looks almost the same, and also measures humidity. Both run on 3.3 V and answer at 0x76 or 0x77.
