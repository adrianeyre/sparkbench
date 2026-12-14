<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MQ-3** module carries a gas sensor that smells **alcohol vapour**. Inside the mesh cap a tin-dioxide bead is heated to a few hundred degrees; the more of the gas in the air, the lower its resistance. It senses from about 0.05 to 10 mg/L of alcohol in air.

The module has four pins: **VCC** (5 V), **GND**, **AO** and **DO**. **AO** is the voltage across a load resistor in series with the sensor, so it rises as the gas rises: read it with `analogRead`. **DO** goes low when AO passes the level set by the blue knob, for a simple alarm with no program.

The heater draws about 150 mA, too much for a board's 3.3 V pin, and needs about 10 s to warm up: until then AO reads high. Breath alcohol testers use the same sensor, with a calibration against known samples. Use it for breathalyser projects and for sensing spilled spirits.
