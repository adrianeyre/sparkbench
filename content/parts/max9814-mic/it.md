<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **modulo microfono MAX9814** è un microfono con controllo automatico del guadagno (AGC): abbassa da solo il guadagno per i suoni forti e lo alza per quelli deboli, così l'uscita resta più o meno della stessa grandezza. Questo va bene per registrare le voci, ma lo rende poco adatto a distinguere i suoni forti da quelli deboli.

I suoi pin sono AR, OUT, GAIN, VDD (2,7–5,5 V) e GND. OUT resta a 1,25 V e oscilla al massimo di circa 1 V in su o in giù. GAIN imposta il guadagno massimo: scollegato 60 dB, a GND 50 dB, a VDD 40 dB. AR imposta quanto velocemente cambia il guadagno; lascialo scollegato.

Imposta il **Livello del suono** (dB) e l'**Altezza del suono** durante un'esecuzione; leggi OUT su un pin analogico come per il MAX4466.
