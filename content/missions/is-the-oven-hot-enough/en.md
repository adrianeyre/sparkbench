<!-- Mission 321. Words only: the circuit and checks are in is-the-oven-hot-enough.json. -->

## title

Is the oven hot enough?

## summary

A thermocouple can go inside a hot oven, where other sensors would melt. Wire up a MAX6675 and light an LED when the oven reaches 180 °C.

## complete

Your oven thermometer works. The thermocouple makes a tiny voltage, about 41 µV per degree. The MAX6675 amplifies it, turns it into a number and sends it over SPI. It also tells the board when the probe is unplugged.

## step:add-module

Add a **MAX6675 thermocouple module**. Its **GND** goes by the black wire and its **VCC** to the board’s **5V** Pin. Then **SO** goes to **D4**, **CS** to **D5** and **SCK** to **D6**.

## step:heat-the-oven

Press **Run** and open the **Serial monitor**. It reads the kitchen, about 25 °C. Select the module and raise its **Temperature** to 200 °C. The oven is ready, so the LED lights.

## step:unplug-probe

Now turn on **Thermocouple unplugged**. The Program sees the open probe and says so, instead of printing a wrong number.

## tip:heat-the-oven

Press **Run**, then select the module and raise its **Temperature**.

## tip:unplug-probe

Select the module and turn on **Thermocouple unplugged** while it runs.

## hint:needs-module

Drag a **MAX6675 thermocouple module** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vcc-not-on-5v

The module’s **VCC** must share a column with the board’s **5V** Pin.

## hint:gnd-not-to-minus

The module’s **GND** must share a column with the black wire.

## hint:so-not-on-d4

The module’s **SO** must share a column with the board’s **D4** Pin.

## hint:cs-not-on-d5

The module’s **CS** must share a column with the board’s **D5** Pin.

## hint:sck-not-on-d6

The module’s **SCK** must share a column with the board’s **D6** Pin.

## hint:no-reading

The board has printed no reading. Press **Run** and check the five wires.

## hint:led-lit

The LED current is not right yet.

## hint:oven-cold

The LED is dark. Select the module and raise its **Temperature** to 180 °C or more while the Circuit runs.

## hint:no-open-warning

The Program has not said the probe is open. Select the module and turn on **Thermocouple unplugged**.

## deeper:two-metals

A thermocouple is two wires of different metals joined at the tip. Heat the tip and a small voltage appears between the other ends. A K-type uses chromel and alumel, and works up to about 1250 °C.

## deeper:cold-junction

The voltage depends on the difference between the hot tip and the cold end at the module. So the MAX6675 also measures its own temperature and adds it back. This is called cold-junction compensation.
