## title

Inverti un motoriduttore

## summary

Un chip a ponte H, come l’SN754410 o l’L293D, permette a un motore di girare nei due versi. Due interruttori scelgono avanti o indietro.

## complete

Il chip scambia per te i due collegamenti del motore. Un interruttore manda la corrente nel motore in un verso, l’altro la manda nel verso opposto. Un chip a ponte H come l’SN754410 o l’L293D è il modo in cui la maggior parte delle macchinine e dei robot va in retromarcia.

## step:add-driver

Aggiungi un **chip driver a ponte H**. Un **SN754410** è un buon inizio; un **L293D** è uguale all’interno. Mettilo attraverso lo spazio centrale. I suoi piedini 1, 8 e 16 vanno vicino al filo rosso e il suo piedino 4 vicino al filo nero. I piedini 2 e 7 vanno ai due interruttori.

## step:add-motor

Aggiungi un **motoriduttore** tra i piedini 3 e 6 del chip. Premi **Avvia**, seleziona l’interruttore di sinistra e spunta **Interruttore acceso**: il motore gira in avanti.

## step:go-backwards

Spegni l’interruttore di sinistra. Seleziona l’interruttore di destra e spunta **Interruttore acceso**. La corrente nel motore scorre nell’altro verso, quindi gira all’indietro.

## tip:go-backwards

Spegni l’interruttore di sinistra, poi seleziona l’interruttore di destra e spunta **Interruttore acceso**.

## hint:needs-driver

Trascina un **SN754410** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:enable-not-high

Il piedino 1 (il piedino di abilitazione) deve stare nella stessa colonna del filo rosso.

## hint:power-not-high

Il piedino 16 deve stare nella stessa colonna del filo rosso.

## hint:ground-not-low

Il piedino 4 deve stare nella stessa colonna del filo nero.

## hint:input-not-on-button

Il piedino 2 deve stare nella stessa colonna dell’interruttore di sinistra.

## hint:needs-motor

Trascina un **motoriduttore** dal cassetto **Parti**.

## hint:motor-not-on-out1

La gamba + del motore deve stare nella stessa colonna del piedino 3 del chip.

## hint:motor-not-on-out2

La gamba − del motore deve stare nella stessa colonna del piedino 6 del chip.

## hint:forward-current

Il motore non riceve ancora la corrente giusta.

## hint:motor-still

Il motore non gira. Seleziona l’interruttore di sinistra e spunta **Interruttore acceso**.

## hint:backward-volts

Il motore non gira ancora all’indietro.

## hint:wrong-way

Il motore gira ancora in avanti. Spegni quello di sinistra e accendi quello di destra.

## deeper:the-h

Il chip ha quattro interruttori attorno al motore, disegnati come la lettera H. Chiudi quello in alto a sinistra e quello in basso a destra e la corrente va in un verso nel motore. Chiudi l’altra coppia e va nell’altro verso.

## deeper:two-chips

L’L293D e l’SN754410 hanno gli stessi piedini. L’SN754410 sopporta un po’ più di corrente e perde un po’ meno tensione. Quindi puoi scambiare l’uno con l’altro.
