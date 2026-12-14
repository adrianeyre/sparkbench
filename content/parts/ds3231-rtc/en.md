<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **DS3231** is a precise real-time clock. Like the DS1307, it keeps the date and time and tells a board over I2C at address 0x68, and a CR2032 coin cell keeps it counting while the power is off. Its crystal is inside the chip and is kept accurate as the temperature changes, so it drifts by only a minute or so a year.

It also has a thermometer, read in quarter degrees, and two alarms. When an alarm's time comes, its INT/SQW Pin goes LOW until the Program clears it, which can wake a board or start a buzzer. Set the other way, the same Pin gives a square wave instead. The 32K Pin gives a steady 32.768 kHz.

It runs on 3.3 V or 5 V. Without its cell it forgets the time at a power cut and says so: `lostPower()` is true until a Program sets the time again.

It suits accurate clocks, alarm clocks and loggers that stamp each reading with the time.
