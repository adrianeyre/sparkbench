<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **TSL2561** is a light sensor that measures in lux, the unit for how bright light looks to people. Inside are two photodiodes: one sees visible and infrared light, the other only infrared. Taking one from the other leaves the light the eye sees, so it reads correctly under sunlight, bulbs and LEDs alike.

The small board has six pins: VCC, GND, SCL, SDA, ADDR and INT. It has no regulator, so it needs **3.3 V**: 5 V damages it. ADDR picks its I2C address: wired to GND it is 0x29, left open it is 0x39, and wired to VCC it is 0x49, so up to three share one bus. INT goes low when the light leaves a window the board sets.

It suits light meters, lamps that switch on at dusk and screens that dim in the dark.
