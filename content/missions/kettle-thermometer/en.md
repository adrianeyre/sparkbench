<!-- Mission 191. Words only: the circuit and checks are in kettle-thermometer.json. -->

## title

Kettle thermometer

## summary

A science class wants to see water boil at 100 °C. Read a PT100 probe through a MAX31865 amplifier, accurate to a fraction of a degree.

## complete

The class watched water boil at 100 °C. A PT100 is a thin platinum wire: its resistance rises in a steady, well-known way as it warms, so it makes a very accurate thermometer.

## step:add-max31865

The board has a **C** Program loaded. Select the board to read it.

Add the **MAX31865 PT100 amplifier**. Wire **VIN** to **5V**, **GND** to **GND**, **CS** to **D10**, **SDI** to **D11**, **SDO** to **D12** and **CLK** to **D13**. Press **Run**: the Serial monitor shows the water’s temperature.

## step:boil

Heat the kettle: keep it running, select the amplifier and raise its **Temperature** to **100 °C**. The Serial monitor says **Boiling!**

## tip:boil

Press **Run**, then set the amplifier’s **Temperature** to 100 °C.

## hint:needs-max31865

Drag a **MAX31865 PT100 amplifier** from the **Parts** drawer.

## hint:max31865-not-wired

The MAX31865 needs **CS** to **D10**, **SDI** to **D11**, **SDO** to **D12** and **CLK** to **D13**, and **VIN** to **5V**, **GND** to **GND**.

## hint:no-water

Press **Run** and open the **Serial monitor**.

## hint:not-boiling

Not boiling yet. While it runs, set the amplifier’s **Temperature** to 100 °C.

## deeper:platinum

The PT100 is 100 Ω at 0 °C, and about 138.5 Ω at 100 °C. The MAX31865 compares it with an exact 430 Ω resistor on the board and sends the ratio as a 15-bit number. The library turns that into degrees.

## deeper:wires

The wires to the probe have resistance too, which would read as extra heat. With three or four wires, the MAX31865 measures the wires and takes them away.
