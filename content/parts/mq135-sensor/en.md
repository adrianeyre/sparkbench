<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MQ-135** module carries a gas sensor that smells **ammonia, benzene, smoke and carbon dioxide (CO2)**. Inside the mesh cap a tin-dioxide bead is heated to a few hundred degrees; the more of the gas in the air, the lower its resistance. It senses from about 10 to 1000 ppm of ammonia, and fresh air reads like about 400 ppm of CO2.

The module has four pins: **VCC** (5 V), **GND**, **AO** and **DO**. **AO** is the voltage across a load resistor in series with the sensor, so it rises as the gas rises: read it with `analogRead`. **DO** goes low when AO passes the level set by the blue knob, for a simple alarm with no program.

The heater draws about 150 mA, too much for a board's 3.3 V pin, and needs about 20 s to warm up: until then AO reads high. The MQ135 library turns the reading into a CO2 estimate: fresh outdoor air is about 400 ppm, and above about 1000 ppm a room feels stuffy. Use it to tell when a room needs fresh air.
