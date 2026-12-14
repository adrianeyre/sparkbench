<!-- Mission 229. Words only: the circuit and checks are in read-a-light-meter.json. -->

## title

Read a light meter

## summary

A BH1750 light meter tells a board how bright it is, in lux, over two wires. Make a night light with it.

## complete

Your light meter works. The BH1750 measures the light and sends a number to the board over I2C, using the SDA and SCL Pins. The board prints the lux. When the light falls below 50 lx, the board’s Program lights the LED, like a night light.

## step:add-meter

Add a **BH1750** light meter. Its VCC Pin goes to the board’s **5V** Pin and its GND Pin by the black wire. Its SDA goes to the board’s **A4** and its SCL to **A5**. The board is already running its Program.

## step:read-light

Press **Run**. The board prints the light level. Then select the meter and lower **Light level** to 20 lx. The LED comes on.

## tip:read-light

Press **Run**, then select the meter and slide **Light level** down.

## hint:needs-meter

Drag a **BH1750** from the **Parts** drawer.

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

## hint:no-reading

The board has printed no light reading. Press **Run** and check the four wires from the meter.

## hint:led-lit

The LED current is not right yet.

## hint:light-still-bright

The LED is dark. Select the meter and lower **Light level** below 50 lx while the Circuit runs.

## deeper:lux-scale

Lux measures how much light lands on a surface. A dark room is about 1 lx, a living room about 100 lx, an office about 500 lx and bright sun over 50 000 lx. An LDR gives only a changing resistance, but the BH1750 gives a number in real units, set up in the chip.
