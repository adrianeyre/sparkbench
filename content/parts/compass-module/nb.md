<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Dette **QMC5883L-kompasset** er et treakset magnetometer. Det måler jordens magnetfelt, og ut fra de to flate komponentene kan et kort finne ut hvilken vei modulen peker: retningen, fra 0° (nord) rundt gjennom 90° (øst).

Det sitter på et lite kort med en fempinners kontakt: VCC, GND, SCL, SDA og DRDY. Det svarer på I2C-adresse 0x0D, har egen regulator og egne pull-up-motstander, så det går på 3,3 V eller 5 V, og DRDY går høy mens en ny måling er klar. Eldre kort har HMC5883L, som svarer på 0x1E med et annet registerkart; de fleste modulene som selges i dag har QMC5883L.

Hold det flatt med X-pilen rettet mot det du vil ha retningen til. Motorer, magneter og stål i nærheten forstyrrer det. Det passer til robotretning, digitale kompass og å finne nord.
