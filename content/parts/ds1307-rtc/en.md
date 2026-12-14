<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **DS1307** is a real-time clock: a chip that counts seconds, minutes, hours, days, months and years, and tells a board the date and time over I2C at address 0x68. A board's own clock starts again from nothing each time it is switched on. This one keeps going.

It sits on a small blue board with a holder for a CR2032 coin cell. While the board's power is on, the clock runs from VCC. When the power goes, it carries on from the cell, so the time is still right when you switch back on. Take the cell out (switch off **Coin cell fitted**) and the time is lost at every power cut: the clock starts again, stopped, at 1 January 2000, until a Program sets it.

In the simulator the clock starts at the real date and time when the Run starts, and counts at the Run's speed. Its SQW Pin can give a square wave, 1 Hz for a ticking colon on a clock face. It needs about 5 V: below 1.25 times its 3 V cell (about 3.75 V) it switches to the cell and stops answering, so a 3.3 V supply is not enough.

It suits clocks, timers and data loggers that must remember the time when unplugged.
