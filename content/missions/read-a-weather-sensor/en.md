<!-- Mission 241. Words only: the circuit and checks are in read-a-weather-sensor.json. -->

## title

Read a weather sensor

## summary

A DHT11 or DHT22 measures temperature and humidity and sends them to a board on a single wire.

## complete

Your weather sensor works. The DHT sends the board a short burst of pulses on its DATA wire, which holds the temperature and the humidity. The board prints them every two seconds. When the temperature passes 28 °C, the Program lights the LED. A DHT22 is more exact than a DHT11.

## step:add-sensor

Add a **DHT22** sensor. A **DHT11** will do the same job. Its VCC goes to the board’s **5V** Pin and its GND by the black wire. Its DATA goes to the board’s **D2** Pin.

## step:warm-the-air

Press **Run** and open the **Serial monitor**. The board prints the temperature and the humidity. Select the sensor and raise **Temperature** to 30 °C. The LED lights.

## tip:warm-the-air

Press **Run**, then select the sensor and raise **Temperature**.

## hint:needs-sensor

Drag a **DHT22** or **DHT11** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vcc-not-to-5v

The sensor’s VCC must share a column with the board’s **5V** Pin.

## hint:gnd-not-to-minus

The sensor’s GND must share a column with the black wire.

## hint:data-not-on-d2

The sensor’s DATA must share a column with the board’s **D2** Pin.

## hint:no-reading

The board has printed no reading. Press **Run**, wait a few seconds and check the three wires.

## hint:led-lit

The LED current is not right yet.

## hint:air-still-cool

The LED is dark. Select the sensor and raise **Temperature** above 28 °C while the Circuit runs.

## deeper:dht11-or-dht22

The DHT11 gives whole degrees, from 0 to 50 °C, and humidity from 20 to 90 %. The DHT22 gives tenths of a degree, from −40 to 80 °C, and humidity from 0 to 100 %. Both need two seconds between readings. Their Programs use the same library, but you tell it which one you have.
