<!-- Mission 113. Words only: the circuit and checks are in pico-weather-screen.json. -->

## title

A Pico weather screen in Python

## summary

Build a small weather screen: a Python Program on the Pico-style board reads a DHT22 and draws it on an OLED screen.

## complete

Your weather screen works. A sensor, a screen and a few lines of Python: that is how a home thermostat shows you the room.

## step:add-sensor

The **Pico-style board** has a **Python** Program loaded. Select the board to read it. Every two seconds it asks a **DHT22** for the temperature and the humidity (how damp the air is), then draws them on a screen.

First add the **DHT22**. Wire its **VCC** to **3V3**, its **DATA** to **GP15** and its **GND** to **GND**.

## step:add-screen

Now add the **OLED screen**. It talks over **I2C**: two wires, **SDA** for data and **SCL** for the clock. Wire **GND** to **GND**, **VCC** to **3V3**, **SCL** to **GP5** and **SDA** to **GP4**.

## step:run-it

Press **Run**. After a moment the screen shows the temperature and the humidity. Select the DHT22 and change its **Temperature**: the screen follows two seconds later.

## tip:run-it

Press **Run** and watch the OLED screen.

## hint:sensor-not-wired

The DHT22 has three wires to join: **VCC** to **3V3**, **DATA** to **GP15** and **GND** to **GND**. Its third pin stays empty.

## hint:screen-not-wired

The screen needs four wires: **GND** to **GND**, **VCC** to **3V3**, **SCL** to **GP5** and **SDA** to **GP4**. Check SDA and SCL are not swapped.

## hint:screen-blank

The screen shows no reading yet. Keep it running for a moment. If it stays blank, read the error under the code: it names the line that failed.

## deeper:one-wire

The DHT22 sends its whole reading down one DATA wire: 40 bits, made of short and long pulses. `sensor.measure()` asks for a reading and decodes the pulses. The sensor needs about two seconds between readings, so the Program sleeps for two seconds.

## deeper:i2c

I2C lets many Components share the same two wires. Each one has an address, and the screen answers to 0x3C. The Program never names it: `SSD1306_I2C` uses 0x3C unless you give it another.
