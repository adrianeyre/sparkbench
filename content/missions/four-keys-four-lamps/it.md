## title

Quattro tasti, quattro lampade

## summary

Un tastierino 1×4 ha un filo comune e un filo per ogni tasto. Ogni tasto accende la lampada accanto.

## complete

Ogni tasto ha acceso il suo LED. Il filo comune va a massa, e ogni filo dei tasti va a un pin con un pull-up. Premere un tasto unisce il suo pin a massa, quindi il pin legge basso.

## step:start-board

Una scheda **microcontrollore**, un **tastierino 1×4** e quattro LED sono collegati. Premi **Avvia**. I LED restano spenti.

## step:press-key

Seleziona il **tastierino** e premi il tasto **3**. La scheda stampa «Key 3» e il terzo LED si accende.

## tip:start-board

Premi **Avvia**.

## tip:press-key

Seleziona il tastierino e premi il tasto 3.

## hint:needs-keys

Manca il tastierino. Trascina un **tastierino a membrana 1×4** dal cassetto **Parti** sul banco e collegalo alla scheda.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:led-lit-early

Un LED è acceso prima che venga premuto un tasto. Controlla i fili del tastierino.

## hint:key-not-seen

La scheda non ha visto il tasto. Premi **Avvia**, poi seleziona il tastierino e premi il tasto **3**. Controlla i cinque fili.

## deeper:pull-up

I pin della scheda sono impostati su INPUT_PULLUP, che tira ognuno a 5 V con un grosso resistore dentro il chip. Un tasto premuto unisce il pin a massa, e la massa vince. Quindi il pin legge **basso** finché il tasto è premuto.
