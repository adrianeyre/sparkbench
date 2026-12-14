## title

Interruttore per motore con transistor di potenza

## summary

Un transistor NPN di potenza può portare la corrente di cui un motore ha bisogno. Usane uno per far girare un motore.

## complete

Il tuo motore gira. Una piccola corrente nel resistore di base lascia scorrere una corrente molto più grande nel motore. Un TIP31C, un TIP41C, un MJE3055 o un BD139 farebbero tutti questo lavoro. Il diodo assorbe il picco che il motore genera quando si ferma.

## step:add-transistor

Aggiungi un **transistor NPN di potenza**. Un **TIP31C** è un buon inizio. Va bene anche un **TIP41C**, un **MJE3055** o un **BD139**. Il suo emettitore (E) va al filo nero. La sua base (B) va vicino al resistore da 470 Ω. Il suo collettore (C) va vicino al piedino inferiore del motore.

## step:add-button

Aggiungi un **pulsante** dal filo rosso al resistore da 470 Ω. Premi **Avvia** e tienilo con **Tieni premuto**. Il motore gira.

## hint:needs-transistor

Trascina un transistor NPN di potenza dal cassetto **Parti**. Un TIP31C è una buona scelta.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:emitter-not-to-minus

L'emettitore (E) deve condividere una colonna con il filo nero, così è unito a −.

## hint:base-not-to-resistor

La base (B, il piedino centrale) deve condividere una colonna con il resistore da 470 Ω.

## hint:collector-not-to-motor

Il collettore (C) deve condividere una colonna con il piedino inferiore del motore.

## hint:needs-button

Trascina un pulsante dal cassetto **Parti**.

## hint:motor-current

La corrente del motore non è ancora giusta.

## hint:motor-off

Il motore non gira. Tieni il pulsante con **Tieni premuto**. Controlla che il pulsante unisca il filo rosso al resistore da 470 Ω.

## deeper:tab

I transistor di potenza hanno una linguetta metallica. Porta via il calore. Un motore può assorbire un ampere o più, e un piccolo transistor TO-92 si brucerebbe. Un TIP31C porta 3 A, un TIP41C 6 A e un MJE3055 10 A.
