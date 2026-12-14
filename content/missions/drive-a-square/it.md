<!-- Mission 114. Words only: the circuit and checks are in drive-a-square.json. -->

## title

Disegna un quadrato

## summary

Vai avanti, fai un quarto di giro, e ripeti quattro volte: il robot disegna un quadrato.

## complete

Il tuo robot ha percorso un quadrato ed è finito vicino a dove era partito. Ogni lato era un tratto dritto. Ogni angolo era un quarto di giro sul posto. Il programma decide quanto dura ognuno.

## step:join-right-motor

Per ora non si può dire al motore destro in che verso girare. Aggiungi due Fili: uno dal pin 8 della scheda al pin 10 del driver, e uno dal pin 2 al pin 15 del driver.

## step:square

Apri l’**Arena** e premi **Avvia**. Il robot va avanti, poi gira a sinistra sul posto, per quattro volte. Dovrebbe passare sulla zona traguardo nell’angolo lontano e fare un giro completo.

## tip:square

Scegli **Arena** sopra il Banco, poi premi **Avvia**. Se avvii sul Banco, il robot resta sollevato e non può muoversi. Se succede, premi **Reimposta** e avvia di nuovo nell’Arena.

## hint:right-input-a-missing

Collega il pin 8 della scheda al pin 10 del driver, dove lo mostra il suggerimento trasparente.

## hint:right-input-b-missing

Collega il pin 2 della scheda al pin 15 del driver, dove lo mostra il suggerimento trasparente.

## hint:missed-corner

Il robot non è arrivato all’angolo lontano. Controlla che le due ruote girino in avanti nei tratti dritti.

## hint:not-turned-round

Il robot non ha fatto un giro completo. Controlla che, a ogni angolo, la ruota destra giri in avanti mentre la sinistra gira all’indietro.

## deeper:dead-reckoning

Il robot non sa dove si trova. Va avanti per un po’ e gira per un po’, e basta. Questo si chiama **navigazione stimata**. A ogni angolo si sommano piccoli errori, quindi dopo tanti quadrati il robot si sposta sempre di più. I robot veri controllano con dei sensori, come i contagiri delle ruote o una bussola, per non perdere la strada.
