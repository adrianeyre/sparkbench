<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **striscia LED APA102** è una fila di LED colorati, ognuno con il suo minuscolo chip. A differenza di una striscia tipo WS2812B, ha due fili di ingresso: **CI**, un clock, e **DI**, i dati. Questo la rende SPI: ogni bit viene letto quando il clock batte, quindi i tempi non devono essere esatti e i LED si possono aggiornare molto velocemente.

Un fotogramma inizia con 32 bit a zero. Poi ogni LED prende 32 bit: una luminosità da 0 a 31, poi blu, verde e rosso. Il primo LED tiene il primo pacchetto e passa avanti il resto.

Le strisce lunghe consumano molta corrente, quindi da' loro un'alimentazione da 5 V tutta loro e collega la sua massa a quella della scheda.

Si usa per effetti di luce veloci e display a persistenza della visione.
