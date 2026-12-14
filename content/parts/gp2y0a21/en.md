<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **GP2Y0A21** is an infrared distance sensor. One window shines an infrared beam; the other sees where the reflected spot lands, and the angle tells it how far away the object is. It turns that into a voltage on Vo: about 0.4 V at 80 cm, rising to about 2.3 V at 10 cm and to its peak of about 3.1 V at 7 cm.

The curve is not a straight line: the voltage roughly follows one over the distance, so a board turns it back into centimetres with a formula or a table. Its measuring range is 10 to 80 cm. Closer than about 7 cm the voltage falls again, so a very near object reads as if it were farther away. Keep things out of that range, or mount the sensor a little way back from the edge of your robot.

It has three pins, Vo, GND and VCC, and runs from about 5 V. Read Vo with analogRead. It suits robot obstacle sensing, wall following and automatic taps.
