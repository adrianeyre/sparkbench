<!-- Mission 230. Words only: the circuit and checks are in count-colours-with-a-tcs3200.json. -->

## title

Count colours with a TCS3200

## summary

A TCS3200 turns each colour of light into a stream of pulses. A board times them and lights the LED of the strongest colour.

## complete

Your colour sensor works. The TCS3200 has four colour filters. The board picks one with the S2 and S3 Pins and times how long OUT stays low. A shorter pulse means more of that colour. The board lights the red, green or blue LED for the strongest one.

## step:add-sensor

Add a **TCS3200 colour sensor**. Its S0, S1, S2 and S3 Pins go to the board’s pins **D4**, **D5**, **D6** and **D7**. Its OUT goes to **D8**. Its VCC goes to the board’s **5V** Pin and its GND by the black wire.

## step:show-red

Press **Run**. The board prints a pulse length for each colour. Then select the sensor and pick the **Ripe tomato** preset for its **Colour**. The red LED lights.

## tip:show-red

Press **Run**, then select the sensor and pick the **Ripe tomato** preset for **Colour**.

## hint:needs-sensor

Drag a **TCS3200 colour sensor** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vcc-not-to-5v

The sensor’s VCC must share a column with the board’s **5V** Pin.

## hint:gnd-not-to-minus

The sensor’s GND must share a column with the black wire.

## hint:s0-not-on-d4

The sensor’s S0 must share a column with the board’s **D4** Pin.

## hint:s3-not-on-d7

The sensor’s S3 must share a column with the board’s **D7** Pin.

## hint:out-not-on-d8

The sensor’s OUT must share a column with the board’s **D8** Pin.

## hint:no-reading

The board has printed no colour reading. Press **Run** and check the wires from the sensor.

## hint:red-lit

The red LED current is not right yet.

## hint:colour-not-red

The red LED is dark. Select the sensor and pick the **Ripe tomato** preset for **Colour** while the Circuit runs.

## deeper:pulse-timing

The TCS3200 turns light into a square wave. The more light of the chosen colour, the faster the wave. The S0 and S1 Pins scale the wave down, so a board can follow it. The board measures how long OUT stays low: a short pulse is a fast wave, and a fast wave is a strong colour.
