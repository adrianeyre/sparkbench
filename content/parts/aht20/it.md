<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**AHT20** è un sensore economico di temperatura e umidità. Legge la temperatura con circa ±0,3 °C e l'umidità con circa ±2 %, più che sufficiente per una stanza, un armadio o un vaso di piante.

Ha quattro pin: VIN, GND, SCL e SDA. Funziona da 2,2 V a 5,5 V e risponde sempre all'indirizzo I2C 0x38, quindi su un bus ce ne può stare uno solo. Una scheda gli chiede di misurare, aspetta circa 80 ms mentre un flag di occupato è attivo, poi legge insieme temperatura e umidità.

Sostituisce il più vecchio AHT10, e le librerie dell'uno di solito funzionano con l'altro.
