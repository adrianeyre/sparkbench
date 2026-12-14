<!-- Mission 232. Words only: the circuit and checks are in measure-uv-light.json. -->

## title

Measure UV light

## summary

A VEML6070 measures ultraviolet light, the kind that burns skin. A board reads it over I2C.

## complete

Your UV meter works. The VEML6070 sends a number to the board over I2C. The bigger the UV index, the bigger the number. The module has no pull-up resistors of its own, so two 4.7 kΩ resistors hold SDA and SCL high.

## step:add-uv

Add a **UV sensor (VEML6070)**. Its VIN goes to the board’s **5V** Pin and its GND by the black wire. Its SDA goes to **A4** and its SCL to **A5**, by the two 4.7 kΩ resistors.

## step:read-uv

Press **Run** and open the **Serial monitor**. The board prints the UV light level. Then select the sensor and raise **UV index** to 11. The level climbs.

## tip:read-uv

Press **Run**, then select the sensor and raise **UV index**.

## hint:needs-uv

Drag a **UV sensor (VEML6070)** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vin-not-to-5v

The sensor’s VIN must share a column with the board’s **5V** Pin.

## hint:gnd-not-to-minus

The sensor’s GND must share a column with the black wire.

## hint:sda-not-on-a4

The sensor’s SDA must share a column with the board’s **A4** Pin.

## hint:scl-not-on-a5

The sensor’s SCL must share a column with the board’s **A5** Pin.

## hint:no-reading

The board has printed no UV reading. Press **Run** and check the wires from the sensor.

## hint:uv-not-raised

The level has not climbed. Select the sensor and raise **UV index** to 11 while the Circuit runs.

## deeper:uv-index

The UV index runs from 0 to 11 or more. Up to 2 is low. From 3 to 5 is moderate: wear sun cream. From 8 to 10 is very high. The sensor sees only UV light, so a window that blocks UV hides the sun from it.
