## title

Leggi un joystick

## summary

Un joystick da pollice è fatto di due potenziometri e un pulsante. Una scheda legge dove si trova la leva.

## complete

La scheda ha letto la tua leva. A riposo ogni asse è vicino al centro, circa 512. Spinta fino a un'estremità, legge circa 1023. La leva è fatta di due potenziometri, uno per sinistra e destra e uno per su e giù. Premere la leva è un pulsante.

## step:add-stick

Una scheda **microcontrollore** con un LED rosso e uno verde è sulla basetta. Aggiungi un **joystick**. Collega i suoi pin VRx e VRy ai pin A0 e A1 della scheda, e il suo pin SW al pin 2. Collega il suo pin **+5V** al pin 5V della scheda, e il suo pin GND al filo nero.

## step:press-stick

Premi **Avvia** e apri il **Monitor seriale**. La scheda stampa X e Y, entrambi vicini a 512. Seleziona il joystick e usa **Tieni premuto**. La scheda aggiunge la parola «pressed».

## tip:press-stick

Premi **Avvia**. Apri il **Monitor seriale**. Premi la leva.

## hint:needs-stick

Trascina un **joystick** dal cassetto **Parti** sul banco.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:vrx-not-on-a0

VRx del joystick deve essere unito al pin A0 della scheda.

## hint:vry-not-on-a1

VRy del joystick deve essere unito al pin A1 della scheda.

## hint:sw-not-on-pin

SW del joystick deve essere unito al pin 2 della scheda.

## hint:vcc-not-on-5v

Il pin +5V del joystick deve essere unito al pin 5V della scheda.

## hint:gnd-not-to-minus

Il pin GND del joystick deve essere unito al filo nero.

## hint:press-not-seen

La scheda non ha visto la pressione. Premi **Avvia**, poi seleziona il joystick e usa **Tieni premuto**. Controlla i cinque fili.

## deeper:two-pots

Ogni asse è un potenziometro da 10 kΩ con la leva sul suo cursore. Al centro, il cursore è a metà della tensione di alimentazione, quindi la scheda legge circa 512 su 1023. Spingi la leva in un verso e la tensione sale. Spingila nell'altro e scende.
