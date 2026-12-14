<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **sensore riflettente** contiene un LED a infrarossi e un fototransistor affiancati in un blocco nero, entrambi rivolti nella stessa direzione. La luce del LED raggiunge il transistor solo rimbalzando su qualcosa davanti. Una superficie bianca a pochi millimetri rimanda molta luce; una nera, o lontana, ne rimanda pochissima.

Ha quattro piedini: l'anodo (A) e il catodo (K) del LED, e il collettore (C) e l'emettitore (E) del transistor. Non ha resistenze proprie. Metti una resistenza in serie al LED (circa 220 Ω a 5 V), e una resistenza di pull-up dall'alimentazione al collettore. La tensione del collettore è allora bassa su una superficie bianca e alta su una nera. Funziona meglio a circa 2-3 mm dalla superficie.

È il sensore dentro la maggior parte dei moduli per seguire la linea, e si usa per seguire una linea, contare i segni su una ruota e individuare la carta in una stampante.
