<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**HC-06** è un modulo seriale Bluetooth, il cugino più semplice dell'HC-05. Collegalo alla porta seriale di una scheda e quello che la scheda manda su TX va via Bluetooth a un telefono, e quello che manda il telefono arriva sull'RX della scheda, a 9600 baud.

Ha quattro pin (VCC, GND, TXD e RXD) dove l'HC-05 ne ha sei: non ci sono EN né STATE. Può essere solo slave, quindi aspetta che un telefono o un HC-05 master si colleghi a lui; non può mai iniziare un collegamento da solo. VCC accetta da 3,6 a 6 V e RXD e TXD funzionano a 3,3 V, quindi il TX di una scheda a 5 V passa da un partitore (1 kΩ e 2 kΩ) prima di RXD.

Risponde ai comandi AT ogni volta che non è collegato a niente, senza pulsanti da premere. Le sue risposte non hanno fine riga: `AT` dà OK, e `AT+NAMEROBOT` gli cambia nome e dà OKsetname. Va bene per progetti comandati dal telefono in cui la scheda aspetta solo di essere collegata.
