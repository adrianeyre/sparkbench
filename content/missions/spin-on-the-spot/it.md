<!-- Mission 113. Words only: the circuit and checks are in spin-on-the-spot.json. -->

## title

Gira sul posto

## summary

Fai girare una ruota in avanti e l’altra all’indietro, e il robot gira su sé stesso, proprio dove si trova.

## complete

Il tuo robot ha girato su sé stesso, sul posto. Le sue ruote giravano alla stessa velocità ma in versi opposti, quindi il suo centro è rimasto fermo. È così che un robot con due ruote motrici gira senza spostarsi.

## step:join-enables

Il driver per motori funziona solo quando i suoi pin di **enable** sono HIGH. La scheda mette HIGH i suoi pin 5 e 6. Aggiungi due Fili: uno dal pin 5 della scheda al pin 1 del driver, e uno dal pin 6 al pin 9 del driver.

## step:spin

Apri l’**Arena** e premi **Avvia**. La ruota sinistra gira all’indietro e quella destra in avanti. Guarda il robot fare almeno un giro completo, senza allontanarsi.

## tip:spin

Scegli **Arena** sopra il Banco, poi premi **Avvia**. Se avvii sul Banco, il robot resta sollevato e non può muoversi. Se succede, premi **Reimposta** e avvia di nuovo nell’Arena.

## hint:left-enable-missing

Collega il pin 5 della scheda al pin 1 del driver, dove lo mostra il suggerimento trasparente.

## hint:right-enable-missing

Collega il pin 6 della scheda al pin 9 del driver, dove lo mostra il suggerimento trasparente.

## hint:not-spinning

Il robot non ha ancora fatto un giro completo. Controlla di aver avviato nell’Arena e che i due Fili di enable siano al loro posto.

## hint:wandered-off

Il robot si è spostato invece di girare dove si trova. Le due ruote devono girare alla stessa velocità, in versi opposti.

## deeper:turn-radius

Quando le due ruote vanno nello stesso verso a velocità diverse, il robot fa una curva. Più grande è la differenza, più stretta è la curva. Quando le velocità sono uguali e opposte, la curva si riduce a un punto: il centro dell’asse. Questo è girare sul posto.
