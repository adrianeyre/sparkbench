<!-- Mission 144. Words only: the circuit and checks are in weather-station-on-a-screen.json. -->

## title

Weather station on a screen

## summary

Build a weather station for a kitchen windowsill: a BME280 measures temperature, humidity and air pressure, and an OLED shows them with a forecast.

## complete

Your weather station works. Two parts share the same two wires, because each answers only to its own I2C address. Falling pressure is still how barometers forecast rain.

## step:add-sensor

The board’s **Python** Program reads a **BME280** and draws its readings on an OLED. Select the board to read it.

Add the **BME280**. It runs on 3.3 V only: wire **VCC** to **3V3** and **GND** to **GND**. Then **SDA** to **GP4** and **SCL** to **GP5**.

## step:add-screen

Now add the **OLED screen** on the same bus. Wire **GND** to **GND**, **VCC** to **3V3**, **SCL** to **GP5** and **SDA** to **GP4**. Press **Run**: the screen shows the weather.

## step:storm

A storm is coming. Keep it running, select the sensor and lower its **Pressure** to **990 hPa**. The forecast changes to **Rain**.

## tip:storm

Press **Run**, then select the sensor and set **Pressure** to 990 hPa.

## hint:needs-sensor

Drag a **BME280** from the **Parts** drawer.

## hint:sensor-not-powered

The BME280 needs **VCC** on **3V3** (not 5 V: it is a 3.3 V part) and **GND** on **GND**.

## hint:sensor-not-wired

The sensor talks over I2C: **SDA** to **GP4** and **SCL** to **GP5**.

## hint:screen-not-wired

The screen needs four wires: **GND** to **GND**, **VCC** to **3V3**, **SCL** to **GP5** and **SDA** to **GP4**.

## hint:screen-blank

The screen shows no weather yet. Check **SDA** and **SCL** aren’t swapped on either part, then press **Run**. **Why isn’t it working?** can tell you more.

## hint:no-storm

The screen doesn’t show 990 hPa yet. Keep it running, select the sensor and set **Pressure** to 990.

## deeper:shared-bus

The OLED answers at address 0x3C and the BME280 at 0x76, so the board can talk to each on the same two wires. With its SDO pin pulled high, the BME280 moves to 0x77, so two of them can share a bus too.

## deeper:calibration

Each BME280 is measured in the factory, and its own correction numbers are stored inside it. The library reads them once at the start, then uses them to turn every raw reading into °C, % and hPa.

## deeper:forecast

Air pressure at sea level is about 1013 hPa. Below about 1000 hPa, air rises, cools and forms clouds, so rain is likely. A real barometer also watches how fast the pressure falls: a quick drop means a storm.
