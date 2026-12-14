<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**MCP4725** è un convertitore digitale-analogico. Una scheda gli invia un numero da 0 a 4095 via I2C, e **OUT** dà una tensione stabile da 0 V fino all'alimentazione in 4096 passi. A 5 V ogni passo vale circa 1,2 mV.

Può anche salvare il numero nella propria EEPROM. Allora parte con quella tensione a ogni accensione, prima che qualsiasi scheda gli abbia parlato. Salvare richiede circa 25 ms.

**A0** sceglie tra due indirizzi: 0x62 quando è basso (come lo lascia il modulo) e 0x63 quando è HIGH. Il modulo ha pull-up propri su SDA e SCL. Funziona da 2,7 V a 5,5 V.

Si usa per produrre tensioni fisse stabili, forme d'onda lente e segnali di prova per circuiti analogici.
