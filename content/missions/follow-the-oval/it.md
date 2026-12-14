<!-- Mission 117. Words only: the circuit and checks are in follow-the-oval.json. -->

## title

Segui l’ovale

## summary

Collega i sensori sinistro e destro della barra alla scheda, e il robot fa tutto il giro di un ovale di nastro nero.

## complete

Il tuo robot ha fatto un giro intero dell’ovale senza perdere la linea. Sui rettilinei il sensore centrale vedeva il nastro. Nelle curve il nastro scivolava sotto un sensore laterale, e il robot girava da quella parte.

## step:join-sides

Il programma non vede ancora i sensori ai lati del centro. Aggiungi due Fili: uno da **D2** della barra al pin 3 della scheda, e uno da **D4** al pin 11.

## step:lap

Apri l’**Arena** e premi **Avvia**. Il robot dovrebbe fare tutto il giro dell’ovale e tornare al punto di partenza, con i sensori sopra la linea per tutto il tempo.

## tip:lap

Scegli **Arena** sopra il Banco, poi premi **Avvia**. Se avvii sul Banco, il robot resta sollevato e non può muoversi. Se succede, premi **Reimposta** e avvia di nuovo nell’Arena.

## hint:left-missing

Collega D2 della barra al pin 3 della scheda, dove lo mostra il suggerimento trasparente.

## hint:right-missing

Collega D4 della barra al pin 11 della scheda, dove lo mostra il suggerimento trasparente.

## hint:lost-the-line

Il robot è uscito dalla linea in una curva. Può girare solo quando un sensore laterale dice alla scheda dov’è la linea. Controlla tutti e due i Fili.

## hint:no-lap

Il robot non è ancora tornato al punto di partenza. Lascialo andare nell’Arena e controlla che segua le curve.

## deeper:bang-bang

Questo programma ferma solo una ruota o fa andare tutte e due. Non sterza mai dolcemente. Si chiama controllo **tutto o niente**, come un riscaldamento che è acceso o spento. Funziona, ma il robot ondeggia. I migliori inseguitori di linea usano le uscite analogiche per sterzare di più quando la linea è più lontana dal centro.
