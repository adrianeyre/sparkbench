<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **GUVA-S12SD** è un sensore di luce ultravioletta. Il suo fotodiodo è fatto di nitruro di gallio, che risponde solo alla luce UV-A e UV-B (circa da 240 a 370 nm), quindi le lampade normali e la luce visibile del sole non lo ingannano. Un amplificatore operazionale sulla scheda trasforma la sua minuscola corrente in una tensione.

La scheda ha tre pin: GND, VCC e OUT. Funziona da 2,5 V a 5 V. OUT dà circa **0,1 V per ogni grado dell'indice UV**, quindi una lettura di 0,5 V vuol dire indice UV 5. Una scheda lo legge con `analogRead`; non c'è nessuna libreria da imparare.

Va bene per misuratori dell'indice UV, promemoria per la crema solare e stazioni meteo.
