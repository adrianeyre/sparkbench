<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **INA226** is a current and power monitor. Current flows from IN+ to IN− through a 0.1 Ω shunt resistor on the board, and the chip measures the tiny voltage across it (2.5 µV a count). It also measures the voltage on VBUS, up to 36 V (1.25 mV a count), and multiplies them to give the power.

The board has eight pins: VCC, GND, SCL, SDA, ALE (alert), VBS, IN+ and IN−. It runs from 2.7 V to 5.5 V and answers at I2C address 0x40 as it comes; solder pads A0 and A1 choose others. Wire VBS to IN− to watch the load's own supply. ALE goes low when a reading passes a limit the board sets.

It suits battery monitors, solar chargers and measuring how much power a project draws.
