<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **reflective sensor** holds an infrared LED and a phototransistor side by side in one black block, both looking the same way. The LED's light reaches the transistor only by bouncing off something in front of it. A white surface a few millimetres away sends back a lot of light; a black one, or one far away, sends back very little.

It has four leads: the LED's anode (A) and cathode (K), and the transistor's collector (C) and emitter (E). It has no resistors of its own. Put a resistor in series with the LED (about 220 Ω at 5 V), and a pull-up resistor from the supply to the collector. The collector's voltage is then low over a white surface and high over a black one. It works best about 2 to 3 mm from the surface.

It is the sensor inside most line tracking modules, and it is used to follow a line, count marks on a wheel and spot paper in a printer.
