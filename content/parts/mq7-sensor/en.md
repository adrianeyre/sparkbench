<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MQ-7** module carries a gas sensor that smells **carbon monoxide (CO)**. Inside the mesh cap a tin-dioxide bead is heated to a few hundred degrees; the more of the gas in the air, the lower its resistance. It senses from about 20 to 2000 ppm.

The module has four pins: **VCC** (5 V), **GND**, **AO** and **DO**. **AO** is the voltage across a load resistor in series with the sensor, so it rises as the gas rises: read it with `analogRead`. **DO** goes low when AO passes the level set by the blue knob, for a simple alarm with no program.

The heater draws about 150 mA, too much for a board's 3.3 V pin, and needs about 30 s to warm up: until then AO reads high. The real MQ-7 is meant to cycle its heater between 5 V and 1.4 V; this one keeps it on, as most hobby modules are used. Use it for a carbon monoxide warning near a boiler or a heater, never as the only alarm in a home.
