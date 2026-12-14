<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**SGP30** ti dice quanto è fresca l'aria. Ha una minuscola piastra calda la cui resistenza cambia quando i gas la toccano. Da questo stima due numeri: eCO₂, un livello equivalente di anidride carbonica in ppm (circa 400 all'aperto, oltre 1000 in una stanza soffocante), e TVOC, il totale degli altri gas come odori e solventi, in ppb.

Ha quattro pin: VIN, GND, SCL e SDA, con un regolatore per 3,3 V o 5 V. Risponde all'indirizzo I2C 0x58. La piastra calda assorbe circa 48 mA, molto più della maggior parte dei sensori.

Dopo che una scheda lo avvia, l'SGP30 legge fissi 400 ppm e 0 ppb per i primi 15 secondi mentre la piastra si scalda. Dopo, va letto una volta al secondo, così può tenere traccia di come appare l'aria pulita.
