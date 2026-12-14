<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MPU9250** er en niakset bevegelsessensor: et treakset akselerometer (helling og risting), et treakset gyroskop (hvor fort den dreier) og et treakset kompass (en AK8963 inni den samme kapselen), alt i én brikke.

GY-9250-kortet har ti pinner: VCC, GND, SCL, SDA, EDA, ECL, AD0, INT, NCS og FSYNC. Regulatoren lar den gå på fra 3 V til 5 V. Den svarer på I2C-adresse 0x68, eller 0x69 med AD0 høy. Kompasset svarer på 0x0C når kortet slår på brikkens bypass, slik bibliotekene gjør. NCS holdes høy for I2C.

Den passer til droner, balanserende roboter og kompass som virker selv når de heller. På en robot i Arenaen kjenner den robotens ekte helling, dreining og retning.
