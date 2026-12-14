## title

Cambia l’interruttore PNP

## summary

Un transistor PNP commuta sul lato +. Molti piccoli transistor PNP fanno lo stesso lavoro.

## complete

Il tuo interruttore PNP funziona. La base parte alta, quindi il LED è spento. Il pulsante tira la base in basso, la corrente esce dalla base e il LED si accende. Un BC557, BC558, BC327, 2N2907, 2N4403, S8550 o 2N5401 potrebbe fare questo lavoro.

## step:add-pnp

Aggiungi un piccolo **transistor PNP**. Un **BC557** è un buon inizio. Vanno bene anche un **BC558**, **BC327**, **2N2907**, **2N4403**, **S8550** o **2N5401**. Il suo emettitore (E) va al filo rosso. La sua base (B) va tra i due resistori da 10 kΩ. Il suo collettore (C) va vicino al resistore del LED. Premi **Avvia**. Il LED resta spento.

## step:add-button

Aggiungi un **pulsante** dal resistore da 10 kΩ inferiore al filo nero. Premi **Avvia** e tienilo premuto con **Tieni premuto**. La base viene tirata in basso e il LED si accende.

## hint:needs-pnp

Trascina un piccolo transistor PNP dal cassetto **Parti**. Un BC557 è una buona scelta.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:emitter-not-to-plus

L’emettitore (E) di un PNP va a +. Mettilo nella colonna del filo rosso.

## hint:base-not-to-divider

La base (B) deve condividere una colonna con il punto tra i due resistori da 10 kΩ.

## hint:collector-not-to-led

Il collettore (C) deve condividere una colonna con il resistore del LED.

## hint:led-on-too-soon

Il LED è acceso prima che il pulsante sia premuto. Controlla i piedini del PNP: emettitore a +, base ai resistori.

## hint:needs-button

Trascina un pulsante dal cassetto **Parti**.

## hint:led-current

La corrente del LED non è ancora giusta.

## hint:led-off

Il LED è spento. Tieni premuto il pulsante con **Tieni premuto**.

## deeper:pairs

Molti transistor PNP hanno un partner NPN con la stessa dimensione e lo stesso guadagno. Il BC557 fa coppia con il BC547, il BC327 con il BC337 e il 2N2907 con il 2N2222. Una coppia ti permette di costruire circuiti che spingono e tirano.
