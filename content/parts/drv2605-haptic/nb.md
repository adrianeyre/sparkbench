<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **DRV2605** er en brikke som får en liten vibrasjonsmotor til å summe på forskjellige måter. Den har 123 innebygde effekter, som klikk, summing og langsomme pulser.

Den snakker over I2C på adresse 0x5A. Koble SDA og SCL til I2C-pinnene på kortet, med pull-up-motstander.

Velg effekter etter nummer, last dem inn i sekvensen dens og send GO. Motoren på M+ og M− spiller dem.

Bruk biblioteket Adafruit_DRV2605 i C, eller adafruit_drv2605 i Python.
