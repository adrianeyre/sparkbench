<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Denne **OLED-skærm** er den på 0,96 tommer og 128 gange 64 pixel, men den taler over SPI i stedet for I2C. SPI er hurtigere, så animationer er jævne.

Den har syv ben. D0 er uret (SCK) og D1 er datainput (MOSI). CS vælger skærmen, DC fortæller, om en byte er en kommando eller et billede, og RES genstarter den.

Den bruges til hurtige grafer og animationer.
