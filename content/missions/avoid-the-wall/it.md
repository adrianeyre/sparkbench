<!-- Mission 115. Words only: the circuit and checks are in avoid-the-wall.json. -->

## title

Evita gli ostacoli

## summary

Collega il sensore a ultrasuoni del robot alla scheda, così il suo programma può fermarlo prima che sbatta contro un muro.

## complete

Il tuo robot si è fermato prima del muro senza toccarlo. Il programma interroga il sensore circa cinquanta volte al secondo. Quando l’eco dice che qualcosa è più vicino di 20 cm, il robot si ferma e si gira da un’altra parte.

## step:add-echo-resistor

Il Filo **Echo** del sensore deve arrivare al pin 11 della scheda passando da un **resistore**. Il resistore protegge il pin se qualcosa va storto. Aggiungi il resistore dove lo mostra il suggerimento trasparente.

## step:stop-in-time

Apri l’**Arena** e premi **Avvia**. Il robot va verso il muro. Dovrebbe fermarsi sulla zona traguardo, a circa 20 cm dal muro, senza mai toccarlo. Poi si gira da un’altra parte.

## tip:stop-in-time

Scegli **Arena** sopra il Banco, poi premi **Avvia**. Se avvii sul Banco, il robot resta sollevato e non può muoversi. Se succede, premi **Reimposta** e avvia di nuovo nell’Arena.

## hint:needs-resistor

Aggiungi un resistore dal cassetto delle parti.

## hint:echo-not-joined

Il resistore deve collegare il Filo Echo del sensore al pin 11 della scheda. Mettilo dove lo mostra il suggerimento trasparente.

## hint:missed-stop-zone

Il robot non si è fermato sulla zona traguardo. Controlla di aver avviato nell’Arena.

## hint:hit-the-wall

Il robot ha toccato il muro. Senza un’eco, il programma non può sapere quanto è lontano il muro. Controlla che il resistore colleghi il Filo Echo al pin 11.

## deeper:speed-of-sound

Il suono viaggia a circa 343 metri al secondo, cioè 0.0343 cm al microsecondo. Il segnale va fino al muro e torna indietro, quindi la distanza è il tempo dell’eco × 0.0343 ÷ 2. È come fare il tempo dell’eco ÷ 58, ed è così che lo calcola il programma.
