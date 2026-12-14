<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Denne **OLED-skjermen** er den på 0,96 tommer, 128 ganger 64, men den snakker over SPI i stedet for I2C. SPI er raskere, så animasjoner går jevnt.

Den har syv pinner. D0 er klokken (SCK) og D1 er datainngangen (MOSI). CS velger skjermen, DC sier om en byte er en kommando eller et bilde, og RES starter den på nytt.

Den brukes til raske grafer og animasjoner.
