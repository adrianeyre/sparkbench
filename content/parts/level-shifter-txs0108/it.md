<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il convertitore di livello **TXS0108** unisce due tensioni logiche su otto linee insieme, in entrambe le direzioni, senza pin di direzione. Il lato A funziona alla tensione più bassa, da 1,2 a 3,6 V su VA; il lato B a quella più alta, da 1,65 a 5,5 V su VB. Un alto su A1 esce come alto alla tensione di VB su B1, e un alto a 5 V su B1 esce su A1 a non più di VA.

Sta su una piccola scheda con due file: VA, da A1 ad A8 e OE su una, VB, da B1 a B8 e GND sull'altra. OE deve essere alto (collegalo a VA) perché i canali funzionino; se è basso, entrambi i lati restano flottanti. VA deve essere sempre l'alimentazione più bassa.

Ogni canale fa passare i segnali attraverso un interruttore con pull-up deboli, quindi va bene per ingressi logici, come l'uscita di un sensore a 5 V verso una scheda a 3,3 V, ma non per LED o altri carichi che richiedono corrente.
