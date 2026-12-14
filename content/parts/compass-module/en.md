<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

This **QMC5883L-style compass** is a three-axis magnetometer. It measures the Earth's magnetic field, and from the two flat components a board can work out which way the module faces: its heading, from 0° (north) round through 90° (east).

It sits on a small board with a five-pin header: VCC, GND, SCL, SDA and DRDY. It answers at I2C address 0x0D, has its own regulator and pull-ups so it runs from 3.3 V or 5 V, and DRDY goes high while a fresh reading is ready. Older boards carry the HMC5883L, which answers at 0x1E with a different register map; most modules sold today carry the QMC5883L.

Hold it flat with the X arrow pointing where you want the heading of. Nearby motors, magnets and steel throw it off. It suits robot headings, digital compasses and finding north.
