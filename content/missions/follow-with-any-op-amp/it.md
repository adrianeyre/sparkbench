## title

Seguire con un amplificatore operazionale qualsiasi

## summary

Molti amplificatori operazionali singoli fanno lo stesso lavoro. Usane uno qualsiasi per copiare la tensione di una manopola e accendere un LED.

## complete

Il tuo inseguitore funziona. L'amplificatore operazionale copia la tensione della manopola sulla sua uscita, e il LED prende la corrente dall'amplificatore operazionale, non dalla manopola. Un 741, un TL071, un OP07 o un CA3140 farebbero tutti questo lavoro.

## step:add-op-amp

Aggiungi un **amplificatore operazionale** singolo. Il classico **741** è un buon inizio. Va bene anche un **TL071**, un **OP07** o un **CA3140**. Il suo ingresso + va vicino al piedino centrale della manopola. Poi aggiungi un **Filo** dalla sua uscita al suo ingresso −. Questa è la **retroazione**. Premi **Avvia**. L'uscita copia la manopola: circa 4,5 V.

## step:add-led

Aggiungi un **LED** dal resistore da 330 Ω al filo nero. Il suo piedino lungo è rivolto verso il resistore. Seleziona la manopola e imposta la **Posizione della manopola** a 0,7. Premi **Avvia**. L'uscita copia ancora la manopola, e il LED si accende.

## hint:needs-op-amp

Trascina un amplificatore operazionale singolo dal cassetto **Parti**. Un 741 è una buona scelta.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:no-power

Il pin di alimentazione + dell'amplificatore operazionale deve condividere una colonna con il filo rosso. Il suo pin di alimentazione − va al filo nero.

## hint:input-not-on-knob

L'ingresso + dell'amplificatore operazionale deve condividere una colonna con il piedino centrale della manopola, il cursore.

## hint:no-feedback

Unisci l'uscita dell'amplificatore operazionale al suo ingresso − con un Filo.

## hint:output-wrong

L'uscita non copia la manopola. Controlla il Filo di retroazione, e che la **Posizione della manopola** sia a metà.

## hint:led-not-on-output

Il resistore e il LED devono formare una catena dall'uscita dell'amplificatore operazionale al filo nero. Il piedino lungo del LED è rivolto verso il resistore.

## hint:output-sags

L'uscita non è circa 6,3 V. Imposta la **Posizione della manopola** a 0,7 e controlla che il LED non sia collegato direttamente alla manopola.

## hint:led-current

Il LED non fa ancora quello che dovrebbe.

## hint:led-dim

Il LED è debole. Gira la manopola a 0,7 e premi **Avvia**.

## deeper:single-chips

Questi chip hanno tutti un amplificatore operazionale dentro e gli stessi piedini. Dentro sono diversi. Il 741 è il vecchio classico. Il TL071 e il CA3140 hanno una resistenza d'ingresso altissima, quindi non caricano quasi per niente la manopola. L'OP07 è fatto per errori minuscoli, quindi resta preciso. Per un LED e una manopola va bene uno qualsiasi.
