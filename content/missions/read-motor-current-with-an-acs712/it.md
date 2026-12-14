## title

Leggere la corrente di un motore con un ACS712

## summary

Un ACS712 porta la corrente di un carico e dà una tensione che la segue. Una scheda legge quella tensione e calcola la corrente.

## complete

Il tuo misuratore di corrente funziona. Tutta la corrente del motore passa attraverso l’ACS712. Il suo piedino OUT riposa a metà dell’alimentazione, 2,5 V, e si sposta di 185 mV per ogni ampere. La scheda legge OUT sul suo piedino A0 e calcola i milliampere.

## step:add-motor

Il **sensore di corrente ACS712** è già sul Banco, collegato alla scheda. Il suo IP+ è sul filo rosso e il suo IP− aspetta un carico. Aggiungi un **motore DC**. Il suo piedino + va nella colonna dove finisce il Filo IP− dell’ACS712. Il suo piedino − va vicino al filo nero.

## step:run-motor

Premi **Avvia** e apri il **Monitor seriale**. Il motore parte e la scheda stampa la sua corrente in milliampere.

## tip:run-motor

Premi **Avvia** e apri il **Monitor seriale**.

## hint:needs-motor

Trascina un **motore DC** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:motor-not-on-ipm

Il piedino + del motore deve condividere una colonna con l’estremità del Filo IP− dell’ACS712.

## hint:motor-not-to-minus

Il piedino − del motore deve condividere una colonna con il filo nero.

## hint:out-not-on-a0

Il Filo OUT dell’ACS712 deve arrivare al piedino **A0** della scheda. È già collegato: non spostarlo.

## hint:no-reading

La scheda non ha stampato nessuna lettura. Premi **Avvia** e controlla che il motore sia al suo posto.

## hint:motor-turns

La corrente del motore non è ancora giusta.

## hint:motor-not-fed

Nessuna corrente arriva al motore. Controlla che entrambi i suoi piedini siano nelle colonne giuste.

## deeper:half-supply

Il sensore può misurare la corrente in entrambi i versi, quindi la corrente zero sta a metà del suo intervallo: 2,5 V. Un componente da 5 A si sposta di 185 mV per ogni ampere, da circa 1,6 V a −5 A fino a 3,4 V a +5 A. Una scheda con un convertitore a 10 bit vede passi di circa 26 mA.
