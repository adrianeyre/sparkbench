<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **VEML7700** is a light sensor that measures in lux, from the dim light of a dark room (about 0.004 lx a count) to bright sunshine (about 120 000 lx). Its photodiode has a filter that matches the human eye, and a second white channel sees all visible light.

The board has five pins: VIN, 3Vo, GND, SCL and SDA. Its regulator lets it run from 3.3 V or 5 V, and 3Vo is that regulator's output. It always answers at I2C address 0x10. A board chooses a gain and an integration time: a longer time and higher gain see dimmer light.

It suits light meters, plant lights and displays that follow the brightness of a room.
