<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MPU9250** er en niakset bevægelsessensor: et treakset accelerometer (hældning og rysten), et treakset gyroskop (hvor hurtigt den drejer) og et treakset kompas (en AK8963 i samme pakke), alt sammen i én chip.

GY-9250-printet har ti ben: VCC, GND, SCL, SDA, EDA, ECL, AD0, INT, NCS og FSYNC. Dets regulator lader det køre på 3 V til 5 V. Den svarer på I2C-adresse 0x68 eller 0x69 med AD0 høj. Kompasset svarer på 0x0C, når boardet slår chippens bypass til, som bibliotekerne gør. NCS er trukket høj til I2C.

Den passer til droner, balancerende robotter og kompasser, der stadig virker, når de hælder. På en robot i Arena mærker den robottens virkelige hældning, drejning og kurs.
