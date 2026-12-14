<!-- Mission 320. Words only: the circuit and checks are in ten-millivolts-a-degree.json. -->

## title

Ten millivolts a degree

## summary

An LM35 puts out 10 mV for each degree Celsius. Wire one to a board, measure its voltage, and warn when it gets hot.

## complete

Your thermometer works. The LM35 needs no library: at 25 °C it puts out 0.25 V, and the Program multiplies the voltage by 100 to get degrees. Above 30 °C the Program lights the LED.

## step:add-lm35

Add an **LM35 temperature sensor**. Its **+VS** goes to the board’s **5V** Pin, its **GND** by the black wire and its **VOUT** to **A0**. Press **Run**. The room is 25 °C, so VOUT is 0.25 V.

## step:heat-it

Open the **Serial monitor**: it says about 25 °C. Select the LM35 and raise its **Temperature** to 35 °C. VOUT rises to 0.35 V and the LED lights.

## tip:heat-it

Keep it running, then select the LM35 and raise its **Temperature**.

## hint:needs-lm35

Drag an **LM35** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vs-not-on-5v

The LM35’s **+VS** must share a column with the board’s **5V** Pin.

## hint:gnd-not-to-minus

The LM35’s **GND** must share a column with the black wire.

## hint:out-not-on-a0

The LM35’s **VOUT** must share a column with the board’s **A0** Pin.

## hint:out-voltage

VOUT is not about 0.25 V. Check that **+VS** and **GND** are not swapped, and press **Run**.

## hint:no-reading

The board has printed no reading. Press **Run** and open the **Serial monitor**.

## hint:led-lit

The LED current is not right yet.

## hint:still-cool

The LED is dark. Select the LM35 and raise its **Temperature** above 30 °C while the Circuit runs.

## deeper:why-no-library

A DHT or a DS18B20 sends its reading as bits, so the board needs a library to decode them. The LM35 just makes a voltage. The board’s ADC turns 0 to 5 V into 0 to 1023, so each step is about 5 mV: half a degree.

## deeper:better-resolution

The LM35 never goes above 1.5 V, so most of the ADC’s range is wasted. Some Programs switch the board to its 1.1 V internal reference. Then each step is about 1 mV, a tenth of a degree, but the sensor can only read up to 110 °C.
