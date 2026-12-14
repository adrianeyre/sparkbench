<!-- Mission 142. Words only: the circuit and checks are in weather-e-paper.json. -->

## title

Weather e-paper that keeps its image

## summary

Make a weather card for a garden shed with no mains power. E-paper shows the reading, then keeps it without using any power at all.

## complete

Your weather card works. E-paper only uses power to change the picture, which is why it’s used for shop shelf labels and e-readers.

## step:add-sensor

The board’s **Python** Program reads a **DHT22** once and draws the reading on e-paper. Select the board to read it.

Add the **DHT22**. Wire **VCC** to **3V3**, **DATA** to **GP15** and **GND** to **GND**.

## step:add-paper

Add the **2.9" e-paper**. It talks over **SPI**: **CLK** to **GP18**, **DIN** to **GP19** and **CS** to **GP17**. Then **DC** to **GP20**, **RST** to **GP21** and **BUSY** to **GP22**. Power it from **3V3** and **GND**.

## step:run-it

Press **Run** and watch the panel. It flashes as it refreshes, for about two seconds, then shows the reading. The Program has ended, but the picture stays.

## tip:run-it

Press **Run** and wait about three seconds.

## hint:sensor-not-wired

The DHT22 needs three wires: **VCC** to **3V3**, **DATA** to **GP15** and **GND** to **GND**.

## hint:paper-not-wired

Check the six signal wires: **CLK** to **GP18**, **DIN** to **GP19**, **CS** to **GP17**, **DC** to **GP20**, **RST** to **GP21** and **BUSY** to **GP22**.

## hint:paper-not-powered

The e-paper needs **VCC** on **3V3** and **GND** on **GND**.

## hint:paper-blank

The panel shows no reading yet. A refresh takes about two seconds, so keep it running. If **BUSY** isn’t wired, the Program can’t tell when it has finished.

## deeper:ink

Each dot of e-paper is a tiny capsule of black and white grains. A voltage pulls one colour to the top. Once the voltage is gone, the grains stay where they are, so the picture stays too.

## deeper:battery

A shed card could wake once an hour, read the sensor, refresh for two seconds, then sleep. Most of the time it uses almost nothing, so a small battery lasts for months.
