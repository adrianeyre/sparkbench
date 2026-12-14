<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Dette **kompas i QMC5883L-stil** er et magnetometer med tre akser. Det måler Jordens magnetfelt, og ud fra de to vandrette komponenter kan et kort regne ud, hvilken vej modulet vender: dets retning, fra 0° (nord) rundt gennem 90° (øst).

Det sidder på et lille print med en fem-polet stikliste: VCC, GND, SCL, SDA og DRDY. Det svarer på I2C-adresse 0x0D, har sin egen regulator og pull-up-modstande, så det kører på 3,3 V eller 5 V, og DRDY går høj, mens en frisk måling er klar. Ældre print har HMC5883L, som svarer på 0x1E med et andet registerkort; de fleste moduler, der sælges i dag, har QMC5883L.

Hold det vandret med X-pilen pegende i den retning, du vil kende. Motorer, magneter og stål i nærheden forvirrer det. Det passer til robotretninger, digitale kompasser og til at finde nord.
