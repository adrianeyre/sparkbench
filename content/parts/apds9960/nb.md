<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**APDS-9960** er tre sensorer i én liten pakke. Den sier hvor nær noe er (et nærhetstall fra 0, langt unna, til 255, veldig nær), leser rødt, grønt, blått og klart lys, og ser en hånd som feier opp, ned, til venstre eller til høyre. Den snakker med et kort over I2C på adresse 0x39.

Den sitter på et lite lilla kort med en mørk avlang pakke som har to vinduer: ett for en infrarød LED og ett for sensorene. INT-pinnen går lav når noe skjer, som en bevegelse eller en hånd som kommer nær. Den går bare på 3,3 V: 5 V på VCC ødelegger den.

Den passer til berøringsfrie brytere, lamper du vinker til og telefoner som slår av skjermen når du holder dem mot øret.
