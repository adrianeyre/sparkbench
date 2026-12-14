## title

Una luce da portico che sorveglia

## summary

Collega un sensore di movimento a una lampada, in modo che si accenda quando qualcuno si muove.

## complete

Il sensore di movimento ha acceso la lampada finché vedeva movimento, poi l’ha tenuta accesa per il suo tempo di mantenimento e l’ha lasciata andare. Non lavorare mai sulla vera tensione di rete: questa è una simulazione.

## step:wire-the-pir

Aggiungi un **Sensore di movimento**. Collega la L dell’alimentazione alla sua **L**, e la sua **Lout** alla L della lampada.

## step:someone-moves

Premi **Avvia**. Seleziona il sensore di movimento e attiva il suo **Movimento**. La lampada si accende.

## step:they-leave

Disattiva il movimento. La lampada resta accesa per il tempo di mantenimento di 2 secondi, poi si spegne.

## tip:wire-the-pir

Il sensore di movimento va nel filo di fase, come un interruttore a muro.

## tip:someone-moves

Premi prima Avvia. Poi attiva il movimento del sensore di movimento.

## tip:they-leave

Disattiva il movimento e lascia il circuito in funzione per qualche secondo.

## hint:pir-live

Collega la L dell’alimentazione alla L del sensore di movimento.

## hint:pir-lamp

Collega la Lout del sensore di movimento alla L della lampada.

## hint:lamp-dark

La lampada non è accesa. Il circuito è in funzione e il movimento è attivo?

## hint:lamp-still-lit

La lampada è ancora accesa. Disattiva il movimento e continua a eseguire.

## deeper:hold-time

Un sensore PIR vede i cambiamenti di calore quando qualcuno si muove. Una persona ferma può sparire dalla sua vista, quindi l’interruttore tiene la luce accesa per un po’ dopo l’ultimo movimento. Quelli veri ti lasciano impostare quel tempo.
