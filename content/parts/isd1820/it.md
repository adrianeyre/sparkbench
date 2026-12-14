<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**ISD1820** è un registratore vocale su una piccola scheda. Tieni **REC** a HIGH e registra quello che sente il suo microfono, per un massimo di 10 secondi. Poi un fronte di salita su **PLAYE** riproduce tutto il messaggio una volta, e **PLAYL** lo riproduce finché resta a HIGH. **FT** (feed-through) manda il microfono dritto all'altoparlante, come un minuscolo impianto di amplificazione. Il messaggio resta nella memoria del chip anche quando manca la corrente.

La scheda ha un connettore a sei pin (VCC, GND, REC, PLAYE, PLAYL e FT), il microfono rotondo, tre pulsanti che fanno la stessa cosa dei pin REC, PLAYE e PLAYL, un LED rosso che si accende mentre registra, e due pin per il suo piccolo altoparlante da 8 Ω. Funziona da 3 a 5 V. Ogni pin di controllo ha una resistenza di pull-down interna, quindi lo fa funzionare un pulsante collegato a VCC o un pin di uscita di una scheda.

Sul banco, quello che sente il microfono è il suo stimolo **Suono al microfono**: l'altezza del suono davanti a lui. Cambialo mentre REC è tenuto premuto e la registrazione segue i tuoi cambiamenti. Va bene per campanelli parlanti, biglietti d'auguri, giocattoli e promemoria a voce.
