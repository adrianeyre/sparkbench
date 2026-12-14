<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **sensore UV** misura la luce ultravioletta, la parte della luce del sole che causa le scottature. Questo è una piccola scheda con il chip VEML6070, che conta la luce UV che cade sulla sua piccola finestra e dà il conteggio come numero. Un conteggio più alto significa un indice UV più alto.

I suoi pin sono VIN, GND, SCL, SDA e ACK. Comunica via I2C, usando gli indirizzi 0x38 e 0x39. Questa scheda non ha resistenze di pull-up, quindi SDA e SCL hanno bisogno ciascuna di una resistenza verso l'alimentazione (4,7 kΩ è comune). Il tempo di integrazione, impostato da un comando della scheda, è per quanto tempo il chip conta per ogni lettura: un tempo più lungo dà letture più grandi e sensibili, ma arrivano più lentamente. ACK è un'uscita di allerta che puoi lasciare scollegata.

Si usa nelle stazioni meteo e negli indicatori UV indossabili, per avvisare quando è ora di cercare un po' d'ombra.
