<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **DRV2605** er en chip, der får en lille vibrationsmotor til at summe på forskellige måder. Den har 123 indbyggede effekter, f.eks. klik, summen og langsomme pulser.

Den taler over I2C på adresse 0x5A. Forbind SDA og SCL til boardets I2C-ben, med pull-ups.

Vælg effekter efter nummer, læg dem i dens sekvens, og send GO. Motoren på M+ og M− afspiller dem.

Brug biblioteket Adafruit_DRV2605 i C eller adafruit_drv2605 i Python.
