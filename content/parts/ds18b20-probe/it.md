<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **DS18B20** è un chip termometro digitale, qui chiuso in un tubo d'acciaio inox su un cavo impermeabile, così può stare in acqua, nel terreno o in un congelatore. Legge da −55 a 125 °C, con ±0,5 °C, a passi da 0,5 °C fino a 0,0625 °C a seconda della risoluzione scelta.

Parla sul bus **1-Wire**: un filo dati, **DQ** (giallo), più **VDD** (rosso) e **GND** (nero). La scheda inizia ogni messaggio con un impulso di reset, e ogni sonda ha un proprio codice ROM a 64 bit, quindi molte sonde possono condividere un solo pin. DQ ha bisogno di un resistore di pull-up da **4,7 kΩ** verso l'alimentazione: la sonda e la scheda tirano la linea solo in basso.

Una lettura completa a 12 bit richiede 750 ms. Se leggi prima di aver chiesto una conversione, ottieni 85 °C, il valore con cui si accende.
