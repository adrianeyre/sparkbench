<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**SHT31** misura temperatura e umidità, ed è uno dei sensori economici più precisi: circa ±0,3 °C e ±2 % di umidità. Invia ogni lettura con un checksum, così una scheda può capire se il messaggio si è rovinato lungo la strada.

Sta su una piccola scheda blu con VIN, GND, SCL, SDA, AD e AL. Un regolatore gli permette di funzionare a 3,3 V o 5 V. Parla I2C a 0x44, o 0x45 se colleghi AD in alto, così due possono condividere un bus. AL è un'uscita di allarme per cui la scheda può impostare dei limiti.

Dentro c'è un piccolo riscaldatore. Accendilo e la lettura sale di qualche grado: serve ad asciugare il sensore dopo che è stato in aria molto umida.
