## title

Muovere un NEMA 17 passo dopo passo

## summary

Un driver step-stick trasforma due semplici segnali, STEP e DIR, nelle correnti di bobina di cui ha bisogno un motore passo-passo NEMA 17.

## complete

Il tuo NEMA 17 gira di due giri in un verso, poi di due giri indietro, accelerando e rallentando. Ogni impulso su STEP è un passo. DIR dice in che verso. I driver A4988 e DRV8825 si chiamano step-stick, e fanno lo stesso lavoro. La scheda non deve mai commutare da sola la grande corrente di bobina.

## step:add-driver

Aggiungi un **driver step-stick**. Un **A4988** è un buon inizio; andrebbe bene anche un **DRV8825**. I suoi pin STEP e DIR vanno ai pin 3 e 4 della scheda. Il suo pin VMOT va vicino al filo rosso e il suo pin GND vicino al filo nero. Su un A4988, unisci RST e SLP, e metti VDD vicino ai 5 V della scheda.

## step:add-motor

Aggiungi un **Motore passo-passo NEMA 17**. I suoi quattro fili vanno ai pin di bobina del driver: 1A e 1B per la prima bobina, 2A e 2B per la seconda. Premi **Avvia**: il motore gira di due giri, poi di due giri indietro.

## hint:needs-driver

Trascina un **driver step-stick**, come un A4988, dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:step-not-on-pin

Lo STEP del driver deve condividere una colonna con il pin 3 della scheda.

## hint:dir-not-on-pin

Il DIR del driver deve condividere una colonna con il pin 4 della scheda.

## hint:vmot-not-to-plus

Il VMOT del driver deve condividere una colonna con il filo rosso.

## hint:gnd-not-to-minus

Il GND del driver deve condividere una colonna con il filo nero.

## hint:needs-motor

Trascina un **Motore passo-passo NEMA 17** dal cassetto **Parti**.

## hint:motor-current

Il motore non riceve ancora la corrente giusta.

## hint:motor-still

Nessuna corrente arriva alle bobine del motore. Controlla che i suoi fili arrivino a 1A, 1B, 2A e 2B, e che il driver sia alimentato.

## hint:program-silent

Il Programma non ha finito i suoi movimenti. Se il motore è fermo, il driver potrebbe non avere alimentazione su VDD, oppure RST e SLP potrebbero non essere uniti.

## deeper:microsteps

Un NEMA 17 fa 200 passi interi per un giro. Il driver può anche dividere ogni passo in metà, quarti e più piccoli. I pin MS scelgono questo. Passi più piccoli rendono il motore più dolce e silenzioso.

## deeper:current-limit

Uno step-stick mantiene la corrente di bobina al **limite di corrente** che imposti, così le bobine non bruciano. L’alimentazione del motore stesso, 12 V, è molto più di quanto servirebbe alle sue bobine. Il driver la spezzetta in impulsi che danno proprio la corrente giusta.
