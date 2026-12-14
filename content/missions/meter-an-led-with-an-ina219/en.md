<!-- Mission 234. Words only: the circuit and checks are in meter-an-led-with-an-ina219.json. -->

## title

Meter an LED with an INA219

## summary

An INA219 sits in the supply path and reports the voltage, current and power to a board. Meter an LED with it.

## complete

Your power meter works. All of the LED’s current flows through a tiny shunt resistor inside the INA219. The chip measures the small voltage across it and works out the current. It tells the board the volts, milliamps and milliwatts over I2C.

## step:add-meter

Add an **INA219 current and voltage sensor**. Its VCC goes to the board’s **5V** Pin and its GND by the black wire. Its SDA goes to **A4** and its SCL to **A5**. Its VIN+ goes by the red wire and its VIN− to the resistor, so the LED’s current flows through it.

## step:read-power

Press **Run** and open the **Serial monitor**. The board prints the volts, the milliamps and the milliwatts. The LED takes about 20 mA.

## tip:read-power

Press **Run** and open the **Serial monitor**.

## hint:needs-meter

Drag an **INA219 current and voltage sensor** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vcc-not-to-5v

The meter’s VCC must share a column with the board’s **5V** Pin.

## hint:gnd-not-to-minus

The meter’s GND must share a column with the black wire.

## hint:sda-not-on-a4

The meter’s SDA must share a column with the board’s **A4** Pin.

## hint:scl-not-on-a5

The meter’s SCL must share a column with the board’s **A5** Pin.

## hint:vinp-not-to-plus

The meter’s VIN+ must share a column with the red wire.

## hint:vinm-not-to-load

The meter’s VIN− must share a column with the 330 Ω resistor.

## hint:no-reading

The board has printed no reading. Press **Run** and check the wires from the meter.

## hint:led-lit

The LED current is not right yet.

## hint:led-not-fed

No current reaches the LED. The meter must sit between the red wire and the resistor.

## deeper:shunt-resistor

The INA219 has a 0.1 Ω shunt resistor. 20 mA through 0.1 Ω drops only 2 mV. The chip’s amplifier is sensitive enough to read that, and it sends the answer as a number over I2C. Because the meter sits in the supply path, it must carry all of the load’s current.
