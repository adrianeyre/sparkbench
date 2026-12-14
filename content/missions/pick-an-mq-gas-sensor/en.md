<!-- Mission 326. Words only: the circuit and checks are in pick-an-mq-gas-sensor.json. -->

## title

Pick an MQ gas sensor

## summary

The MQ-7 smells carbon monoxide, the MQ-135 stuffy air and the MQ-3 alcohol. Any of them can sound an alarm on its own, with no board.

## complete

Your gas alarm works. The module compares AO with the level set by its small dial. When the gas pushes AO past that level, DO is pulled low, and the LED lights. An MQ-7 makes a carbon monoxide alarm, an MQ-135 a stuffy-room alarm and an MQ-3 a breathalyser. Only the sensing bead inside is different.

## step:add-sensor

Add an **MQ gas sensor**. The **MQ-7** is a good choice. An **MQ-135** or an **MQ-3** is wired the same way. Its **VCC** goes by the red wire, its **GND** by the black wire and its **DO** by the LED’s short leg. Press **Run**. While the heater warms up, the LED is lit. After about 30 seconds, the LED goes dark.

## step:smell-gas

Select the sensor and raise its **Gas** level. For the MQ-7, 400 ppm of carbon monoxide is enough. AO rises past the dial’s level, so DO goes low and the LED lights.

## tip:smell-gas

Select the sensor, then raise **Gas** while the Circuit runs. If the LED never lights, turn its **Sensitivity** up.

## hint:needs-sensor

Drag an **MQ-7**, **MQ-135** or **MQ-3** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vcc-not-to-plus

The sensor’s **VCC** must share a column with the red wire.

## hint:gnd-not-to-minus

The sensor’s **GND** must share a column with the black wire.

## hint:do-not-to-led

The sensor’s **DO** must share a column with the LED’s short leg.

## hint:led-dark

The LED is lit, but there is no gas. Keep it running: the heater takes up to 30 seconds to warm up.

## hint:still-warming

The LED is still lit. Keep it running until the heater has warmed up, and check that the sensor’s **Gas** is low.

## hint:led-lit

The LED current is not right yet.

## hint:no-gas

The LED is dark. Select the sensor and raise its **Gas**. If it still stays dark, turn its **Sensitivity** up.

## deeper:heated-bead

Inside each MQ sensor is a small bead of tin oxide, kept hot by a heater. Clean air makes the bead a poor conductor. The gas it is made for lets current through more easily, so AO rises. The heater takes about 150 mA, so these sensors drain a battery fast.

## deeper:which-gas

The MQ-7 is tuned for carbon monoxide and the MQ-3 for alcohol. The MQ-135 reacts to several gases that build up in a stuffy room. The MQ-3’s bead has a much higher resistance, so its module uses a 200 kΩ load resistor instead of 10 kΩ.
