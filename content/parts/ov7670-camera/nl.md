<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **OV7670** is een kleine cameramodule: een beeldsensor van 640 × 480 achter een lens in een houder met schroefdraad. Een board stelt hem in door zijn registers te schrijven via SCCB (I2C op adres 0x21, op SIOC en SIOD), geeft hem een klok op XCLK, en leest elk beeld byte voor byte van D0–D7, getimed door PCLK, HREF en VSYNC.

Zijn rij van 2 × 9 pinnen heeft 3V3, GND, SIOC, SIOD, VSYNC, HREF, PCLK, XCLK, D7–D0, RESET en PWDN. SIOC en SIOD hebben pull-ups van 4,7 kΩ naar 3,3 V nodig, en die heeft de module niet. Hij werkt alleen op 3,3 V: 5 V maakt hem kapot. RESET is op het printje hoog getrokken en PWDN laag.

Kies tijdens het draaien het **Plaatje voor de camera**; een programma dat een beeld leest, ziet dat plaatje.
