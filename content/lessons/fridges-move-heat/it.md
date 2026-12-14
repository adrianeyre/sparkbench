## title

Come un frigo sposta il calore

## summary

Un frigo pompa il calore fuori dalla scatola. Il suo termostato fa andare la pompa finché dentro fa troppo caldo.

## overview

Un frigo non produce freddo. **Sposta calore**. Una pompa chiamata **compressore** spinge un gas speciale in un giro di tubi.

Dentro il frigo il gas si espande e diventa freddo, quindi assorbe calore. Fuori, sul retro, il compressore lo comprime e diventa caldo, quindi cede il calore. Ecco perché il retro di un frigo è tiepido.

Un **condizionatore** è la stessa macchina: sposta il calore dalla tua stanza all'esterno.

Il termostato di un frigo funziona al contrario di quello di una stufa. Si chiude quando fa **troppo caldo**, per far andare il compressore, e si apre quando fa abbastanza freddo.

## components

- **Rete elettrica**: 230 V in corrente alternata.
- **Termostato**: la sua **Funzione** è **Tieni freddo**, impostato a 4 °C. La sua **Temperatura** è l'aria dentro il frigo.
- **Lampada**: si accende finché il compressore andrebbe.

## circuit

Premi **Avvia**. Il frigo è ancora a temperatura ambiente, quindi il termostato è chiuso e la lampada è accesa: il compressore va.

Seleziona il termostato e abbassa la sua **Temperatura** a 2 °C. I contatti si aprono e la lampada si spegne: il compressore si ferma. Alzala a 6 °C e riparte.

## maths

Il termostato avvia il compressore a:

$$ T_on = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

e lo ferma a:

$$ T_off = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:heat-pumps

Un frigo è una pompa di calore. Spostare calore richiede meno energia che produrlo: una buona pompa di calore sposta 3 o 4 joule di calore per ogni joule di elettricità. Al contrario, la stessa macchina può scaldare una casa prendendo calore dall'aria fredda o dal terreno fuori. Questo rapporto si chiama coefficiente di prestazione.
