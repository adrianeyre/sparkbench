<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **SCD40** is a tiny CO₂ sensor that measures real carbon dioxide with sound: a light pulse warms the CO₂ in its chamber and a tiny microphone hears it (photoacoustic sensing). It also measures temperature and humidity, and reads 400 to 2000 ppm.

It sits on a small board with VIN, GND, SCL and SDA and talks I2C at address 0x62, each word followed by a checksum byte. Start periodic measurement and it gives a new reading every 5 seconds; ask whether data is ready before reading it.

It suits small CO₂ monitors for bedrooms and classrooms.
