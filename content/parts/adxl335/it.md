<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**ADXL335** è un accelerometro a tre assi con uscite analogiche. X, Y e Z sono ciascuno una tensione: **1,65 V** senza nessuna spinta lungo quell'asse, e **0,33 V in più per ogni g** (fino a ±3 g). Appoggiato piatto, Z sente la gravità (1 g, quindi circa 1,98 V) e X e Y leggono 1,65 V.

La scheda GY-61 ha cinque pin: VCC, X, Y, Z e GND. Il suo regolatore le permette di funzionare da 3 V a 5 V. Una scheda legge ogni asse con `analogRead`, quindi non serve nessuna libreria. Ogni uscita ha dietro di sé la resistenza interna del chip da 32 kΩ.

Va bene per misuratori di inclinazione, rilevatori di scosse e semplici controller per giochi. Su un robot nell'Arena sente la gravità quando il robot si inclina.
