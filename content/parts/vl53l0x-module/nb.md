<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**VL53L0X** er en laser-avstandssensor. Den sender ut en puls av usynlig infrarødt laserlys og måler hvor lang tid lyset bruker på å sprette tilbake: flytiden. Det gir avstanden i millimeter, fra noen få centimeter og opp til omtrent 2 m, og den bryr seg ikke om hvilken farge målet har.

Den sitter på et lite kort med en sekspinners kontakt: VIN, GND, SCL, SDA, GPIO1 og XSHUT. Den går på 3,3 V eller 5 V og svarer på I2C-adresse 0x29. Hold XSHUT lav, så slår den seg av; slik gir du to sensorer ulike adresser: hold den ene av, bytt adressen til den andre, og la så den første starte. GPIO1 går lav når en måling er klar.

Hver måling tar omtrent 33 ms som standard; et lengre tidsbudsjett gir jevnere målinger. Den passer til hindringsdeteksjon for roboter, håndregistrering og nøyaktig måling av korte avstander.
