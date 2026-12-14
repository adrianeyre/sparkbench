<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MPU6050** is a six-axis motion sensor: a three-axis accelerometer, which feels which way gravity pulls and so how far the board is tilted, and a three-axis gyroscope, which measures how fast it is turning. It has a temperature sensor too, and sends all of it to a board over I2C.

It sits on a small blue board with an eight-pin header: VCC, GND, SCL, SDA, XDA, XCL, AD0 and INT. The board has its own 3.3 V regulator and pull-ups, so it runs from 3.3 V or 5 V. Leave AD0 open or low and it answers at address 0x68; tie AD0 high and it answers at 0x69, so two can share one bus. INT goes high when the chip has news for the board, such as a sudden movement. XDA and XCL are for a second sensor you would rarely use.

The chip wakes up asleep: a library's begin() wakes it. Its accelerometer reads up to ±2 g by default, its gyroscope up to ±250 °/s. It suits balancing robots, spirit levels, gesture controllers and step counters.
