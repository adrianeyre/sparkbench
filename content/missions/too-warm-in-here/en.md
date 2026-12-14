<!-- Mission 324. Words only: the circuit and checks are in too-warm-in-here.json. -->

## title

Too warm in here

## summary

An AHT20 measures the temperature and humidity of a room. Wire one to a board and light an LED when the room gets above 25 °C.

## complete

Your room thermometer works. The AHT20 is a small, cheap sensor that always answers at address 0x38. The library gives its readings as two events, one for temperature and one for humidity.

## step:add-sensor

Add an **AHT20** temperature and humidity sensor. Its **VIN** goes to the board’s **5V** Pin and its **GND** by the black wire. Then **SDA** to **A4** and **SCL** to **A5**.

## step:warm-up

Press **Run** and open the **Serial monitor**. The room is 20 °C. Select the sensor and raise its **Temperature** to 28 °C. The LED lights.

## tip:warm-up

Press **Run**, then select the sensor and raise its **Temperature**.

## hint:needs-sensor

Drag an **AHT20** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vin-not-on-5v

The AHT20’s **VIN** must share a column with the board’s **5V** Pin.

## hint:gnd-not-to-minus

The AHT20’s **GND** must share a column with the black wire.

## hint:sda-not-on-a4

The AHT20’s **SDA** must share a column with the board’s **A4** Pin.

## hint:scl-not-on-a5

The AHT20’s **SCL** must share a column with the board’s **A5** Pin.

## hint:no-reading

The board has printed no temperature. Check that **SDA** and **SCL** are not swapped, then press **Run**.

## hint:led-lit

The LED current is not right yet.

## hint:still-cool

The LED is dark. Select the sensor and raise its **Temperature** above 25 °C while the Circuit runs.

## deeper:fixed-address

Every AHT20 answers at 0x38, and you can’t change it. So two AHT20s can’t share one I2C bus. An SHT31 has an AD pin that moves it from 0x44 to 0x45, so two of those can.

## deeper:module-regulator

The bare AHT20 chip is a 3.3 V part. This module has a small regulator and pull-up resistors on it, so it is happy on 5 V too.
