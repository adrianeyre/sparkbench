## title

Digitare su un tastierino

## summary

Un tastierino 4×4 è fatto di sedici tasti in una griglia. Una scheda scansiona righe e colonne per trovare quale tasto hai premuto.

## complete

La scheda ha visto il tuo tasto e ha stampato la sua scritta. Un tastierino 4×4 ha 8 fili, non 16. Ogni tasto unisce un filo di riga a un filo di colonna. La scheda porta le colonne a livello basso una alla volta e cerca la riga che va bassa insieme a essa.

## step:start-board

Una scheda con **microcontrollore**, un **tastierino 4×4** e un LED verde sono collegati. Premi **Avvia** e apri il **Monitor seriale**. La scheda dice “Press a key.”

## step:press-key

Seleziona il **tastierino** e premi il tasto **5**. La scheda stampa “Key: 5”.

## tip:start-board

Premi **Avvia** e apri il **Monitor seriale**.

## tip:press-key

Seleziona il tastierino e premi il tasto 5.

## hint:needs-keypad

Manca il tastierino. Trascina un **tastierino 4×4** dal cassetto **Parti** sul banco e collegalo alla scheda.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:program-silent

Premi **Avvia** e aspetta un momento che la scheda avvii il suo Programma.

## hint:key-not-seen

La scheda non ha visto il tasto. Premi **Avvia**, poi seleziona il tastierino e premi il tasto **5**. Controlla gli otto fili.

## deeper:scanning

Sedici tasti su sedici pin esaurirebbero una scheda piccola. Una griglia ha bisogno solo di righe più colonne: 4 + 4 = 8 pin. La libreria Keypad porta una colonna a livello basso alla volta. Se anche una riga legge basso, il tasto dove si incrociano è premuto. Un tastierino 3×4, come quello di un telefono, usa lo stesso trucco con 7 fili.
