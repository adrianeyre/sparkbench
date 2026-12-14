<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**AS7341** è un sensore di colore spettrale. Invece di solo rosso, verde e blu, divide la luce in otto strette bande di colore, dal viola (415 nm) al rosso scuro (680 nm), e misura anche la luce chiara e il vicino infrarosso: undici canali in tutto. Legge il colore che ha davanti.

La scheda ha sette pin: VIN, 3Vo, GND, SCL, SDA, INT e GPIO. Il suo regolatore le permette di funzionare a 3,3 V o a 5 V, e risponde all'indirizzo I2C 0x39. Il chip ha sei convertitori, quindi una scheda legge prima da F1 a F4 e poi da F5 a F8, scambiandoli all'interno del chip.

Va bene per confrontare colori, controllare le luci per le piante e fare semplici spettrometri.
