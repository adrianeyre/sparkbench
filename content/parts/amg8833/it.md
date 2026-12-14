<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**AMG8833** (Grid-EYE) è una termocamera con 64 pixel: una griglia 8 × 8 di termometri a infrarossi dietro una minuscola lente. Vede il calore di persone, animali, tazze e termosifoni da 0 a 80 °C, dieci immagini al secondo, anche al buio.

Sta su una scheda con VIN, GND, SCL e SDA, più INT (un allarme quando un pixel supera un livello stabilito) e AD0. Con AD0 alto (come lo lascia la scheda) risponde all'indirizzo I2C 0x69; collega AD0 a massa per 0x68. Ogni pixel si legge in quarti di grado; il termistore interno del chip dà la temperatura della scheda.

Va bene per immagini del calore su un piccolo schermo, contapersone e per trovare oggetti caldi.
