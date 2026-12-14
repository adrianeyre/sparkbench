<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

This display has four characters made of **14 segments** each. With 14 segments it can show letters as well as numbers.

An HT16K33 chip drives it over I2C. Its address is 0x70 to 0x77, set by solder jumpers, so up to eight can share the same two wires.

It is used for short words and codes, like a menu name or an error.
