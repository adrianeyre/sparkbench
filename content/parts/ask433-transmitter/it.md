<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **trasmettitore a 433 MHz** è la metà che trasmette del collegamento radio più economico che esista. Mentre il suo pin DATA è HIGH manda una portante radio a 433 MHz; mentre DATA è LOW sta zitto. Accendere e spegnere la portante in questo modo si chiama modulazione ad ampiezza (ASK), o modulazione on-off.

È una piccola scheda verde quadrata con tre pin: DATA, VCC e GND. VCC accetta da 3 a 12 V, e più volt trasmettono più lontano. Il suo barattolino di metallo rotondo è il risonatore SAW che fissa la frequenza. Un filo da 17 cm saldato sulla piazzola ANT (un quarto della lunghezza d'onda) rende la portata molto più lunga.

Da solo accende e spegne soltanto una portante, quindi una scheda usa la libreria RadioHead (`RH_ASK`) per trasformare un messaggio in una raffica di impulsi con uno schema di inizio e una somma di controllo. Un ricevitore a 433 MHz sulla stessa frequenza lo sente. Gli stessi moduli esistono anche a 315 MHz; una coppia a 315 MHz non può sentire una coppia a 433 MHz. Vanno bene per campanelli senza fili, interruttori a distanza e semplici segnalatori di sensori.
