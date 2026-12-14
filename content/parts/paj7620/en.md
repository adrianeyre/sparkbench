<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **PAJ7620** is a gesture sensor. An infrared LED lights your hand and a tiny camera with its own processor watches it, about 5 to 15 cm away. It recognises nine gestures: up, down, left, right, towards, away, a clockwise circle, an anticlockwise circle and a wave.

The board has five pins: VCC, GND, SCL, SDA and INT. Its regulator lets it run from 3.3 V or 5 V. It answers at I2C address 0x73, and INT goes low each time it sees a gesture, so the board can ask which one.

It suits touch-free switches, lamps and music players you control with a wave of your hand.
