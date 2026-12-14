## title

Cambia il transistor dell’interruttore

## summary

Molti piccoli transistor NPN fanno lo stesso lavoro. Usane uno qualsiasi per comandare un LED con un pulsante.

## complete

Il tuo LED si accende. Un BC337, un BC548, un BC549, un BC550, un 2N4401, un S8050, un 2N5551 o un MPSA42 farebbero tutti questo lavoro. Differiscono per il guadagno, per la corrente che portano e per la tensione che sopportano. Per un piccolo interruttore per LED, vanno bene tutti.

## step:add-transistor

Aggiungi un piccolo **transistor NPN**. Un **BC337** è un buon inizio. Vanno bene anche un **BC548**, **BC549**, **BC550**, **2N4401**, **S8050**, **2N5551** o **MPSA42**. Il suo emettitore (E) va al filo nero. La sua base (B) va vicino al resistore da 10 kΩ. Il suo collettore (C) va vicino al piedino corto del LED.

## step:add-button

Aggiungi un **pulsante** dal filo rosso al resistore da 10 kΩ. Premi **Avvia** e tienilo con **Tieni premuto**. Il LED si accende.

## hint:needs-transistor

Trascina un piccolo transistor NPN dal cassetto **Parti**. Un BC337 è una buona scelta.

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

## deeper:lookalikes

Questi transistor si assomigliano e usano tutti gli stessi tre piedini: E, B e C. I loro numeri mostrano le differenze. Il BC337 porta fino a 800 mA. Il 2N5551 e l’MPSA42 sopportano una tensione molto più alta, oltre 100 V. Il 2N4401 e l’S8050 sono buoni tuttofare. Niente di questo conta per un solo piccolo LED, quindi va bene qualsiasi.
