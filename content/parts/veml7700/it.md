<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **VEML7700** è un sensore di luce che misura in lux, dalla luce debole di una stanza buia (circa 0,004 lx per conteggio) al sole forte (circa 120 000 lx). Il suo fotodiodo ha un filtro che imita l'occhio umano, e un secondo canale bianco vede tutta la luce visibile.

La scheda ha cinque pin: VIN, 3Vo, GND, SCL e SDA. Il suo regolatore gli permette di funzionare a 3,3 V o 5 V, e 3Vo è l'uscita di quel regolatore. Risponde sempre all'indirizzo I2C 0x10. Una scheda sceglie un guadagno e un tempo di integrazione: un tempo più lungo e un guadagno più alto vedono la luce più debole.

Va bene per esposimetri, luci per piante e schermi che seguono la luminosità di una stanza.
