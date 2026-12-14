## title

Scegli un sensore di movimento

## summary

Un PIR o un mini PIR alza la sua uscita quando qualcosa di caldo si muove vicino. Accendi un LED con esso.

## complete

La tua luce a movimento funziona. Quando nulla si muove, il pin OUT del modulo resta basso. Quando qualcuno entra nel raggio, OUT sale e il LED si accende. Un PIR sente il calore di un corpo che si muove.

## step:add-module

Aggiungi un modulo **sensore di movimento**. Vanno bene il **Sensore di movimento PIR** o il **Mini sensore PIR**. Il suo VCC va vicino al filo rosso, il suo GND vicino al filo nero e il suo OUT vicino al resistore da 330 Ω. Premi **Avvia**. Non c’è nessuno vicino, quindi il LED resta spento.

## step:someone-comes

Seleziona il modulo e abbassa la **Distanza dell’ostacolo** a 100 cm, come se qualcuno si avvicinasse. Il LED si accende.

## tip:someone-comes

Seleziona il modulo, poi fai scorrere in basso la **Distanza dell’ostacolo** mentre il Circuito è in funzione.

## hint:needs-module

Trascina un modulo **sensore di movimento** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:vcc-not-to-plus

Il VCC del modulo deve condividere una colonna con il filo rosso.

## hint:gnd-not-to-minus

Il GND del modulo deve condividere una colonna con il filo nero.

## hint:out-not-to-led

L’OUT del modulo deve condividere una colonna con il resistore da 330 Ω.

## hint:led-dark

Il LED è acceso, ma non c’è nessuno vicino. Controlla che OUT non sia unito al filo rosso.

## hint:led-lit-early

Il LED è acceso, ma non c’è nessuno vicino. Controlla che OUT non sia unito al filo rosso.

## hint:led-lit

La corrente dei LED non è ancora giusta.

## hint:nobody-near

Il LED è ancora spento. Seleziona il modulo e abbassa la **Distanza dell’ostacolo** a 100 cm.

## deeper:three-kinds

Un sensore PIR (infrarossi passivo) controlla se un corpo caldo si muove nel suo campo visivo. Il mini PIR fa lo stesso in un contenitore più piccolo. Il modulo radar RCWL-0516 è diverso: invia onde radio e ascolta il movimento in ciò che rimbalza, quindi vede attraverso muri sottili e plastica, cosa che un PIR non può fare.
