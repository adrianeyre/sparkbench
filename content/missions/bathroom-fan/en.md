<!-- Mission 323. Words only: the circuit and checks are in bathroom-fan.json. -->

## title

Bathroom fan

## summary

A shower fills the room with steam. Use an SHT31 humidity sensor to turn on a fan LED when the air gets damp.

## complete

Your bathroom fan works. The SHT31 measures how damp the air is, as relative humidity. Above 60 %, the Program turns the fan on. A real fan would run through a relay or a transistor.

## step:add-sensor

Add an **SHT31** humidity sensor. Its **VIN** goes to the board’s **5V** Pin and its **GND** by the black wire. Then **SDA** to **A4** and **SCL** to **A5**.

## step:take-a-shower

Press **Run** and open the **Serial monitor**. The air is 50 % humidity. Select the sensor and raise its **Humidity** to 80 %, like after a hot shower. The fan LED lights.

## tip:take-a-shower

Press **Run**, then select the sensor and raise its **Humidity**.

## hint:needs-sensor

Drag an **SHT31** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vin-not-on-5v

The SHT31’s **VIN** must share a column with the board’s **5V** Pin.

## hint:gnd-not-to-minus

The SHT31’s **GND** must share a column with the black wire.

## hint:sda-not-on-a4

The SHT31’s **SDA** must share a column with the board’s **A4** Pin.

## hint:scl-not-on-a5

The SHT31’s **SCL** must share a column with the board’s **A5** Pin.

## hint:no-reading

The board has printed no humidity. Check that **SDA** and **SCL** are not swapped, then press **Run**.

## hint:led-lit

The LED current is not right yet.

## hint:still-dry

The fan LED is dark. Select the sensor and raise its **Humidity** above 60 % while the Circuit runs.

## deeper:relative-humidity

Warm air can hold more water than cold air. Relative humidity says how full the air is, compared with the most it could hold at that temperature. At 100 %, water starts to form drops on cold mirrors and windows.

## deeper:checked-readings

The SHT31 sends a small check number, a CRC, after each reading. If a bit gets lost on the wires, the numbers don’t match, and the library reports a failed read instead of a wrong value.
