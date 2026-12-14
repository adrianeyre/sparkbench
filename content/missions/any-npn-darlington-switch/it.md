## title

Interruttore Darlington NPN

## summary

Un transistor Darlington contiene due transistor in un solo contenitore. Usane uno per accendere un LED con un pulsante.

## complete

Il tuo interruttore Darlington funziona. Due transistor in un contenitore danno un guadagno enorme, quindi una piccola corrente di base accende il LED. Un MPSA13, un TIP122 o il semplice Darlington NPN farebbero tutti questo lavoro. Un Darlington ha bisogno di circa 1,4 V alla base e non si accende mai del tutto.

## step:add-darlington

Aggiungi un **transistor Darlington NPN**. Un **MPSA13** è un buon inizio. Vanno bene anche un **TIP122** o il semplice **Darlington NPN**. Il suo emettitore (E) va al filo nero. La sua base (B) va vicino al resistore da 10 kΩ. Il suo collettore (C) va vicino al piedino corto del LED.

## step:add-button

Aggiungi un **pulsante** dal filo rosso al resistore da 10 kΩ. Premi **Avvia** e tienilo con **Tieni premuto**. Il LED si accende.

## hint:needs-darlington

Trascina un transistor Darlington NPN dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:emitter-not-to-minus

L’emettitore (E) deve stare nella stessa colonna del filo nero, così si unisce a −.

## hint:base-not-to-resistor

La base (B, il piedino centrale) deve stare nella stessa colonna del resistore da 10 kΩ.

## hint:collector-not-to-led

Il collettore (C) deve stare nella stessa colonna del piedino corto del LED.

## hint:needs-button

Trascina un pulsante dal cassetto **Parti**.

## hint:led-current

La corrente del LED non è ancora giusta.

## hint:led-off

Il LED è spento. Tieni il pulsante con **Tieni premuto**. Controlla che il pulsante unisca il filo rosso al resistore da 10 kΩ.

## deeper:gain

Un Darlington ha un guadagno di migliaia, quindi può comandare un carico grande con una corrente minuscola. Il prezzo è la tensione: due cadute base–emettitore, circa 1,4 V. Il TIP122 ha anche piccoli resistori all’interno, quindi richiede più corrente di base di un MPSA13. Ecco perché questa Missione usa 10 kΩ e non 1 MΩ. Il TIP122 può portare 5 A.
