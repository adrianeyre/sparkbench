## title

Scegli un modulo rilevatore

## summary

Un modulo di fiamma, di linea, di ostacolo IR o reed porta il suo pin OUT a livello basso quando rileva qualcosa. Accendi un LED con esso.

## complete

Il tuo rilevatore funziona. Il modulo tiene OUT alto finché non rileva nulla, quindi il LED non ha corrente. Quando rileva qualcosa, porta OUT in basso. Così la corrente può scorrere dal filo rosso attraverso il resistore e il LED dentro il modulo. Un modulo sensore di fiamma, un sensore segui-linea, un sensore di ostacoli IR e un modulo interruttore reed funzionano tutti così. I moduli di gas, calore, acqua, luce e tocco funzionano al contrario.

## step:add-module

Aggiungi un **modulo rilevatore**. Un **Modulo sensore di fiamma** è una buona scelta. Un **Sensore segui-linea**, un **sensore di ostacoli IR** o un **Modulo interruttore reed** funziona allo stesso modo. Il suo VCC va vicino al filo rosso, il suo GND vicino al filo nero e il suo OUT vicino al piedino corto del LED. Premi **Avvia**. Non rileva nulla, quindi il LED resta spento.

## step:sense-something

Seleziona il modulo e abbassa la **Distanza dell’ostacolo** a 10 cm, come se una fiamma fosse vicina. Il modulo porta OUT in basso e il LED si accende.

## tip:sense-something

Seleziona il modulo, poi cambia il suo stimolo mentre il circuito è in funzione. Per un sensore di fiamma, abbassa la **Distanza dell’ostacolo**.

## hint:needs-module

Trascina un **modulo rilevatore** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:vcc-not-to-plus

Il VCC del modulo deve stare nella stessa colonna del filo rosso.

## hint:gnd-not-to-minus

Il GND del modulo deve stare nella stessa colonna del filo nero.

## hint:out-not-to-led

L’OUT del modulo deve stare nella stessa colonna del piedino corto del LED.

## hint:led-dark

Il LED è acceso, ma il modulo non rileva nulla. Controlla che il piedino corto del LED sia su OUT, non sul filo nero.

## hint:led-lit-early

Il LED è acceso, ma il modulo non rileva nulla. Controlla che il piedino corto del LED sia su OUT, non sul filo nero.

## hint:led-lit

La corrente del LED non è ancora giusta.

## hint:senses-nothing

Il LED è ancora spento. Seleziona il modulo e abbassa la **Distanza dell’ostacolo** a 10 cm.

## deeper:open-collector-style

Ogni modulo ha un piccolo resistore che tiene OUT alto, e un interruttore che collega OUT a massa quando rileva qualcosa. Il LED sta tra il filo rosso e OUT, quindi si accende solo quando l’interruttore tira giù OUT. I moduli di gas, calore, acqua, luce e tocco fanno l’opposto. Tengono OUT basso a riposo e lo spingono in alto quando rilevano qualcosa. Per quelli, il LED va tra OUT e il filo nero.
