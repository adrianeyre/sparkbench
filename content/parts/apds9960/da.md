<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**APDS-9960** er tre sensorer i én lille pakke. Den fortæller, hvor tæt noget er (et nærhedstal fra 0, langt væk, til 255, meget tæt), læser rødt, grønt, blåt og klart lys og ser en hånd, der fejer op, ned, til venstre eller til højre. Den taler med et board over I2C på adresse 0x39.

Den sidder på et lille lilla print med en mørk aflang pakke med to vinduer: et til en infrarød LED og et til sensorerne. Dens INT-ben går lavt, når der sker noget, f.eks. en bevægelse eller en hånd, der kommer tæt på. Den kører kun på 3,3 V: 5 V på VCC skader den.

Den passer til berøringsfri kontakter, lamper, du vinker til, og telefoner, der slukker skærmen, når du holder dem op til øret.
