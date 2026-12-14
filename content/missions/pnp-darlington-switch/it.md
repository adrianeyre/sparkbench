## title

Interruttore con Darlington PNP

## summary

Un Darlington PNP commuta sul lato +. Tira giù la sua base e scorre una grande corrente.

## complete

Il tuo interruttore Darlington funziona. La base è tenuta alta, quindi il LED parte spento. Il pulsante tira giù la base, e l’enorme guadagno del Darlington lascia scorrere circa 15 mA nel LED. Un TIP127 o il Darlington PNP semplice farebbero questo lavoro.

## step:add-darlington

Aggiungi un **Transistor Darlington PNP**. Un **TIP127** è un buon inizio. Va bene anche il **Darlington PNP** semplice. Il suo emettitore (E) va al filo rosso. La sua base (B) va tra i due resistori da 10 kΩ. Il suo collettore (C) va vicino al resistore del LED. Premi **Avvia**. Il LED resta spento.

## step:add-button

Aggiungi un **pulsante** dal resistore da 10 kΩ in basso al filo nero. Premi **Avvia** e tienilo con **Tieni premuto**. La base viene tirata giù e il LED si accende.

## hint:needs-darlington

Trascina un transistor Darlington PNP dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono collegati direttamente. Rimuovi il filo che li collega.

## hint:emitter-not-to-plus

L’emettitore (E) di un PNP va a +. Mettilo nella colonna del filo rosso.

## hint:base-not-to-divider

La base (B) deve stare nella stessa colonna del punto tra i due resistori da 10 kΩ.

## hint:collector-not-to-led

Il collettore (C) deve stare nella stessa colonna del resistore del LED.

## hint:led-on-too-soon

Il LED è acceso prima di premere il pulsante. Controlla i piedini: emettitore a +, base tra i due resistori.

## hint:needs-button

Trascina un pulsante dal cassetto **Parti**.

## hint:led-current

La corrente del LED non è ancora giusta.

## hint:led-off

Il LED è spento. Tieni premuto il pulsante con **Tieni premuto**.

## deeper:mirror

Un Darlington PNP è lo specchio di uno NPN: un TIP127 si abbina a un TIP122. Entrambi portano fino a 5 A, ed entrambi hanno bisogno di circa 1,4 V tra emettitore e base per accendersi.
