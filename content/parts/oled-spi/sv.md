<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Den här **OLED-skärmen** är skärmen på 0,96 tum med 128 gånger 64, men den pratar via SPI i stället för I2C. SPI är snabbare, så animationer blir mjuka.

Den har sju stift. D0 är klockan (SCK) och D1 är datainmatningen (MOSI). CS väljer skärmen, DC säger om en byte är ett kommando eller en bild, och RES startar om den.

Den används för snabba grafer och animationer.
