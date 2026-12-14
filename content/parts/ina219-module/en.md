<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **INA219** measures current and voltage and sends both to a board over I2C. The current flows in at **VIN+**, through a 0.1 Ω shunt resistor, and out at **VIN−**. The chip measures the tiny voltage across the shunt and works out the current from it.

It also measures the voltage at VIN−, so it can work out the power too. It reads up to 3.2 A and 26 V. Solder jumpers set its address to 0x40, 0x41, 0x44 or 0x45.

It is used to see what a motor, an LED strip or a solar panel draws, and in battery monitors.
