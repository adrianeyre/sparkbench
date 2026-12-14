## title

Scegli un disco piezo

## summary

Un disco piezo ha bisogno di quasi nessuna corrente. Un timer 555 può pilotare un tweeter piezo o un grande disco piezo senza alcun transistor.

## complete

Entrambi i dischi suonano dall’uscita del timer. Un disco piezo è un cristallo che si piega quando la tensione cambia, quindi assorbe quasi nessuna corrente. Il disco grande ha più cristallo e dà una nota più grave e più forte del tweeter.

## step:add-piezo

Il timer 555 è pronto. Aggiungi un **disco piezo** dall’uscita del timer (piedino 3) al binario −. Un **tweeter piezo** è un buon inizio. Premi **Avvia**.

## step:add-second

Aggiungi un **disco piezo grande** accanto al primo, con le gambe nelle stesse due colonne. I due dischi condividono il segnale del timer. Premi **Avvia**.

## hint:needs-piezo

Trascina un **disco piezo**, come un tweeter piezo, dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:piezo-not-on-output

La gamba + del disco deve stare nella stessa colonna del piedino 3 del timer.

## hint:piezo-not-to-minus

La gamba − del disco deve andare al binario −.

## hint:keep-running

Lascia il Circuito in funzione ancora un po’.

## hint:no-sound

Il disco non riceve mai una tensione alta. Controlla che sia sul piedino 3.

## hint:stuck-on

La tensione del disco non scende mai. Controlla il condensatore del timer.

## hint:needs-second

Trascina un secondo **disco piezo** dal cassetto **Parti**.

## hint:discs-not-parallel

I due dischi devono condividere le stesse due colonne.

## hint:second-not-to-minus

Anche la gamba − del secondo disco deve raggiungere il binario −.

## deeper:a-tiny-capacitor

Un disco piezo si comporta come un piccolo condensatore che in più si piega. Il disco grande ha circa 60 nF e il tweeter meno. Il 555 carica e scarica quella capacità, quindi passa solo una corrente minuscola. Ecco perché non serve alcun transistor.
