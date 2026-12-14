<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **BH1750** is a light meter on a chip. It measures how bright the light is in lux, from 1 lux in a dark room up to 65535 lux in bright sun, and sends the number to a board over I2C. In high-resolution mode it reads in steps of 1 lux (or 0.5 lux in the finer mode); the faster low-resolution mode reads in steps of 4 lux.

It sits on a small blue board with a five-pin header: VCC, GND, SCL, SDA and ADDR. The tiny black sensor is near the far edge. Leave ADDR open or low and it answers at address 0x23; tie ADDR high and it answers at 0x5C, so two can share one bus.

It suits automatic lamps, screens that dim in the dark, and plant or weather loggers that need real lux, not just "light" or "dark".
