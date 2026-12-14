<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP4131** er et digitalt potentiometer. Den har en modstandsbane fra P0A til P0B og en slæber, P0W, der glider langs den, præcis som en drejeknap. Et board flytter slæberen over SPI i stedet for en hånd. Der er 129 positioner: 0 sætter slæberen ved P0B og 128 ved P0A, og den starter i midten. Hele banen er 5 kΩ, 10 kΩ, 50 kΩ eller 100 kΩ, valgt med delens indstilling **Modstand**.

Det er en chip med 8 ben. CS, SCK og SDI/SDO er dens SPI-ben, og VSS og VDD giver den strøm fra 1,8 V til 5,5 V. For at sætte slæberen trækker du CS LOW og sender to byte: 0x00 og så positionen. En enkelt byte 0x04 flytter den ét trin op og 0x08 ét trin ned. Banens ender skal holde sig mellem VSS og VDD.

Brug den, hvor et program skal dreje på knappen: en lydstyrkeknap, en skærms kontrast eller en forstærkers forstærkning.
