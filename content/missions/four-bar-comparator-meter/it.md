## title

Misuratore a quattro barre con comparatori

## summary

Un quadruplo comparatore accende più LED man mano che una manopola sale. Due chip possono fare questo lavoro.

## complete

Il tuo misuratore funziona. Ogni comparatore fa una domanda: la manopola è sopra il mio gradino? Quando lo è, la sua uscita tira in basso e il suo LED si accende. Un LM339 o un LM2901 farebbe questo lavoro.

## step:add-comparator

Una manopola e una scala di cinque resistori da 10 kΩ sono pronte. Aggiungi un **quadruplo comparatore**. Un **LM339** è un buon inizio. Va bene anche un **LM2901**. Il piedino 3 va al filo rosso e il piedino 12 al filo nero. Le sue quattro entrate − (piedini 4, 6, 8 e 10) vanno tutte vicino al piedino centrale della manopola. Le sue quattro entrate + vanno ai quattro gradini della scala.

## step:add-leds

Aggiungi quattro **LED**, uno da ogni resistore da 1 kΩ all’uscita del suo comparatore. Ogni piedino lungo guarda verso il suo resistore. Premi **Avvia**. La manopola è a 4,5 V, quindi si accendono i primi due LED. Seleziona la manopola e fai salire la **Posizione della manopola** per accenderne di più.

## hint:needs-comparator

Trascina un quadruplo comparatore dal cassetto **Parti**. Un LM339 è una buona scelta.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:no-power

Il piedino 3 deve condividere una colonna con il filo rosso. Il piedino 12 deve condividere una colonna con il filo nero.

## hint:input-not-on-knob

Il piedino 4, l’entrata − del primo comparatore, deve condividere una colonna con il piedino centrale della manopola.

## hint:step-wrong

Il piedino 5 dovrebbe stare sul primo gradino della scala, circa 1,8 V. Controlla che il chip sia nelle colonne giuste.

## hint:needs-four-leds

Aggiungi quattro LED, uno per ogni uscita del comparatore.

## hint:first-not-low

La prima uscita dovrebbe tirare in basso. Controlla che il piedino corto del LED sia sull’uscita e che la manopola sia a 4,5 V.

## hint:second-not-low

La seconda uscita dovrebbe tirare in basso. Controlla che il piedino corto del LED sia sull’uscita e che la manopola sia a 4,5 V.

## hint:third-not-off

La terza uscita dovrebbe essere spenta, perché il suo gradino è a 5,4 V, sopra la manopola. Controlla che la **Posizione della manopola** sia a metà.

## deeper:pull-low

L’uscita di un comparatore può solo tirare in basso. Il suo LED pende dal filo rosso all’uscita, quindi il LED si accende quando l’uscita tira in basso. Succede quando la manopola (−) è sopra il gradino (+). La scala dà gradini a 1,8, 3,6, 5,4 e 7,2 V. A 4,5 V, due gradini sono superati.
