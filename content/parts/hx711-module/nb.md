<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HX711** er en forsterker og omformer laget for lastceller. Utgangen fra en lastcelle er bitteliten, omtrent en tusendel av forsyningen ved full last, så HX711 forsterker den 128 ganger og gjør den om til et 24-bits tall.

Den snakker med et kort på to egne ledninger, ikke I2C: kortet pulser **SCK** og leser hver bit på **DT**. Kanal A (A+ og A−) leser med forsterkning 128 eller 64, kanal B (B+ og B−) med 32. Den tar 10 målinger i sekundet. **E+** og **E−** gir strøm til broen i lastcellen.

Den er hjertet i kjøkkenvekter, bagasjevekter og bikubevekter.
