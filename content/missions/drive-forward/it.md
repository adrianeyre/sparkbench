<!-- Mission 112. Words only: the circuit and checks are in drive-forward.json. -->

## title

Vai avanti

## summary

Aggiungi il driver per motori a un robot, poi guardalo andare fino a una zona traguardo nell’Arena.

## complete

Il tuo robot è andato avanti fino alla zona traguardo. Le due ruote giravano in avanti alla stessa velocità, quindi è andato dritto. Lungo la strada la sua testa ha guardato a sinistra e a destra.

## step:add-driver

Il robot ha bisogno di un **driver per motori** tra la scheda e i suoi motori. Un pin della scheda non può dare a un motore abbastanza corrente, ma il driver sì. Metti il chip del driver per motori a cavallo del centro della breadboard. I suoi Fili sono già lì.

## step:drive

Apri l’**Arena** e premi **Avvia**. Il robot va avanti per due secondi. Dovrebbe fermarsi sulla zona traguardo verde e guardare a sinistra e a destra lungo la strada.

## tip:drive

Scegli **Arena** sopra il Banco, poi premi **Avvia**. Se avvii sul Banco, il robot resta sollevato e non può muoversi. Se succede, premi **Reimposta** e avvia di nuovo nell’Arena.

## hint:needs-driver

Aggiungi il chip del driver per motori dal cassetto delle parti.

## hint:left-motor-not-on-driver

Il Filo del motore sinistro deve arrivare al pin 3 del driver. Metti il chip dove lo mostra il suggerimento trasparente.

## hint:right-motor-not-on-driver

Il Filo del motore destro deve arrivare al pin 11 del driver. Metti il chip dove lo mostra il suggerimento trasparente.

## hint:driver-not-on-board

Il pin 2 del driver deve essere collegato al pin 4 della scheda. Metti il chip dove lo mostra il suggerimento trasparente.

## hint:missed-goal

Il robot non è arrivato alla zona traguardo. Controlla di aver avviato nell’Arena e che le due ruote girino in avanti.

## hint:head-still

La testa non si è girata. Controlla il Filo che va dal pin 9 della scheda al servo.

## deeper:h-bridge

Dentro il driver per motori ci sono due **ponti H**, uno per ogni motore. Un ponte H ha quattro interruttori intorno al motore. Chiudi una coppia e la corrente scorre in un verso, così il motore gira in avanti. Chiudi l’altra coppia e scorre nell’altro verso, così il motore gira all’indietro. La scheda sceglie solo quale coppia è chiusa. La corrente la dà la batteria.
