<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae'r **MAX31865** yn darllen chwiliedydd **PT100**: gwifren blatinwm denau y mae ei gwrthiant yn 100 Ω ar 0 °C ac yn codi tua 0.39 Ω am bob gradd. Mae'r sglodyn yn pasio cerrynt bach drwy'r chwiliedydd ac yn ei gymharu â gwrthydd cyfeirio 430 Ω cywir, yna'n anfon y gymhareb dros SPI fel rhif 15-did. Mae hynny'n gywir i ffracsiwn o radd o −200 i 550 °C.

Mae gan y bwrdd VIN, GND, 3V3 (allbwn ei reolydd ei hun), CLK, SDO, SDI a CS, ynghyd â DRDY, sy'n mynd yn isel pan fydd darlleniad yn barod. Mae'r chwiliedydd yn mynd i mewn i'r terfynell sgriw gwyrdd â dwy, tair neu bedair gwifren: dywedwch wrth y llyfrgell pa un. Mae trawsnewidiad yn cymryd tua 60 ms. Os daw'r chwiliedydd yn rhydd, mae'r gofrestr namau yn dweud hynny.

Mae'n addas ar gyfer thermomedrau cywir ar gyfer bragu, coginio, ffyrnau ac arbrofion gwyddoniaeth.
