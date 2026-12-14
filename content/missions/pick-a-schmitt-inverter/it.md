## title

Scegli un invertitore Schmitt

## summary

Un qualsiasi invertitore Schmitt, un resistore e un condensatore fanno un lampeggiatore stabile.

## complete

L’invertitore Schmitt crea un clock. Il condensatore si carica attraverso il resistore finché la porta scatta, poi si scarica attraverso di esso finché la porta scatta di nuovo. Il 74HCT14, il 74LS14 e il CD40106 fanno tutti così.

## step:add-chip

Un **LED** giallo è pronto sull’uscita della porta. Aggiungi un chip **invertitore Schmitt** a cavallo dello spazio centrale, vicino al LED. Va bene uno qualsiasi: un 74HCT14, un 74LS14 o un CD40106.

## step:add-timing

Aggiungi un **resistore** da 47 kΩ dall’uscita della porta di nuovo al suo ingresso. Poi aggiungi un **condensatore** da 10 µF dall’ingresso al lato −, con il piedino + sull’ingresso. Premi **Avvia** e guarda il LED lampeggiare.

## hint:needs-gate

Trascina il chip invertitore Schmitt dal cassetto **Parti** nello spazio centrale.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:needs-resistor

Trascina un resistore dal cassetto **Parti**.

## hint:needs-capacitor

Trascina un condensatore dal cassetto **Parti**.

## hint:cap-not-on-input

Il piedino + del condensatore deve collegarsi all’ingresso della porta (piedino 1).

## hint:cap-minus

Il piedino − del condensatore deve collegarsi al lato −.

## hint:keep-running

Lascialo in funzione per un paio di secondi così lo vedi lampeggiare.

## hint:never-on

Il LED non si è ancora acceso. Controlla da che parte è girato e che il chip sia alimentato.

## hint:never-off

Il LED resta acceso. Il condensatore è impostato su 10 µF e il resistore su 47 kΩ, e il resistore collega l’uscita all’ingresso?

## deeper:hysteresis

Ogni porta Schmitt ha due livelli di commutazione, con un intervallo tra loro. Quell’intervallo impedisce all’uscita di vibrare. È ciò che permette a una porta, un resistore e un condensatore di fare un ritmo pulito. Valori più grandi danno un lampeggio più lento.
