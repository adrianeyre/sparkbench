## title

Contare i colori con un TCS3200

## summary

Un TCS3200 trasforma ogni colore della luce in un flusso di impulsi. Una scheda li cronometra e accende il LED del colore più forte.

## complete

Il tuo sensore di colore funziona. Il TCS3200 ha quattro filtri di colore. La scheda ne sceglie uno con i piedini S2 e S3 e misura per quanto tempo OUT resta basso. Un impulso più corto significa più di quel colore. La scheda accende il LED rosso, verde o blu per il più forte.

## step:add-sensor

Aggiungi un **Sensore di colore TCS3200**. I suoi piedini S0, S1, S2 e S3 vanno ai piedini **D4**, **D5**, **D6** e **D7** della scheda. Il suo OUT va a **D8**. Il suo VCC va al piedino **5V** della scheda e il suo GND vicino al filo nero.

## step:show-red

Premi **Avvia**. La scheda stampa la lunghezza dell’impulso per ogni colore. Poi seleziona il sensore e scegli il preset **Pomodoro maturo** per il suo **Colore**. Il LED rosso si accende.

## tip:show-red

Premi **Avvia**, poi seleziona il sensore e scegli il preset **Pomodoro maturo** per **Colore**.

## hint:needs-sensor

Trascina un **Sensore di colore TCS3200** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono collegati direttamente. Rimuovi il filo che li collega.

## hint:vcc-not-to-5v

Il VCC del sensore deve stare nella stessa colonna del piedino **5V** della scheda.

## hint:gnd-not-to-minus

Il GND del sensore deve stare nella stessa colonna del filo nero.

## hint:s0-not-on-d4

L’S0 del sensore deve stare nella stessa colonna del piedino **D4** della scheda.

## hint:s3-not-on-d7

L’S3 del sensore deve stare nella stessa colonna del piedino **D7** della scheda.

## hint:out-not-on-d8

L’OUT del sensore deve stare nella stessa colonna del piedino **D8** della scheda.

## hint:no-reading

La scheda non ha stampato nessuna lettura di colore. Premi **Avvia** e controlla i fili del sensore.

## hint:red-lit

La corrente del LED rosso non è ancora giusta.

## hint:colour-not-red

Il LED rosso è spento. Seleziona il sensore e scegli il preset **Pomodoro maturo** per **Colore** mentre il circuito è in funzione.

## deeper:pulse-timing

Il TCS3200 trasforma la luce in un’onda quadra. Più luce del colore scelto c’è, più veloce è l’onda. I piedini S0 e S1 riducono la scala dell’onda, così una scheda può seguirla. La scheda misura per quanto tempo OUT resta basso: un impulso breve è un’onda veloce, e un’onda veloce è un colore forte.
