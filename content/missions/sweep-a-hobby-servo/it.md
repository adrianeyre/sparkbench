## title

Far oscillare un servo hobbistico

## summary

Un servo hobbistico ruota fino a un angolo. Un piccolo MG90S o un grande MG996R fanno lo stesso lavoro da un solo filo di segnale.

## complete

Il servo oscilla a 0° e poi a 180°. La scheda manda un impulso ogni 20 ms, e la larghezza dell'impulso fissa l'angolo. Un servo piccolo come l'MG90S e uno robusto come l'MG996R usano gli stessi tre fili. Quello grande assorbe solo più corrente.

## step:add-servo

Aggiungi un **servo hobbistico**. Un **micro servo MG90S** è un buon inizio; va bene anche un **servo MG996R** o un semplice **servo**. Il suo piedino di segnale va al pin 9 della scheda. Il suo piedino di alimentazione va vicino al filo rosso e il suo piedino di massa vicino al filo nero.

## step:run-it

Premi **Avvia**. Il servo oscilla da un estremo all'altro, una volta al secondo. Selezionalo per vedere la corrente che assorbe.

## tip:run-it

Premi **Avvia**. Il servo oscilla a 0°, aspetta, poi oscilla a 180°.

## hint:needs-servo

Trascina un **servo hobbistico**, come il micro servo MG90S, dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:signal-not-on-pin

Il piedino di segnale del servo deve condividere una colonna con il pin 9 della scheda.

## hint:power-not-to-plus

Il piedino di alimentazione del servo deve condividere una colonna con il filo rosso.

## hint:ground-not-to-minus

Il piedino di massa del servo deve condividere una colonna con il filo nero.

## hint:servo-current

Il servo non assorbe ancora la corrente giusta.

## hint:servo-still

Il servo non riceve alimentazione. Controlla i suoi tre piedini.

## hint:program-silent

Premi **Avvia** e aspetta un momento che il Programma arrivi all'altra estremità.

## deeper:pulse-width

Un servo hobbistico aspetta un impulso ogni 20 ms. Un impulso di 0,6 ms significa 0°, 1,5 ms significa il centro e 2,4 ms significa 180°. Dentro, un piccolo motore gira finché un sensore dice che ha raggiunto quell'angolo.

## deeper:big-and-small

L'MG90S è un servo piccolo con ingranaggi di plastica o metallo. L'MG996R è più grande e più forte. Un servo grande può assorbire oltre un ampere quando spinge forte, quindi dagli un'alimentazione tutta sua e non il pin da 5 V della scheda.
