## title

Misuratore a quattro gradini con operazionali

## summary

Un quadruplo operazionale confronta una manopola con quattro gradini di una scala di resistori e accende più LED man mano che la manopola sale.

## complete

Il tuo misuratore funziona. Ogni operazionale pone una domanda: la manopola è sopra il mio gradino? La manopola è a 4,5 V, sopra i primi due gradini, quindi si accendono due LED. Gira la manopola verso l’alto e se ne aggiungono altri. Un LM324 o un TL074 potrebbe fare questo lavoro.

## step:add-op-amp

Una manopola e una scala di cinque resistori da 10 kΩ sono pronte. Aggiungi un **quadruplo operazionale**. Un **LM324** è un buon inizio. Va bene anche un **TL074**. Il pin 4 va al filo rosso e il pin 11 al filo nero. I suoi quattro ingressi + (pin 3, 5, 10 e 12) vanno tutti vicino al piedino centrale della manopola. I suoi quattro ingressi − vanno ai quattro gradini della scala.

## step:add-leds

Aggiungi quattro **LED**, uno da ciascun resistore da 1 kΩ al filo nero. Ogni piedino lungo guarda verso il suo resistore. Premi **Avvia**. La manopola è a 4,5 V, quindi si accendono i primi due LED. Seleziona la manopola e fai scorrere la **Posizione della manopola** verso l’alto per accenderne altri.

## hint:needs-op-amp

Trascina un quadruplo operazionale dal cassetto **Parti**. Un LM324 è una buona scelta.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:no-power

Il pin 4 deve condividere una colonna con il filo rosso. Il pin 11 deve condividere una colonna con il filo nero.

## hint:input-not-on-knob

Il pin 3, l’ingresso + del primo operazionale, deve condividere una colonna con il piedino centrale della manopola.

## hint:step-wrong

Il pin 2 dovrebbe stare sul primo gradino della scala, a circa 1,8 V. Controlla che l’operazionale sia nelle colonne giuste.

## hint:needs-four-leds

Aggiungi quattro LED, uno per ogni uscita degli operazionali.

## hint:first-step-low

La prima uscita dovrebbe essere alta. Controlla che la manopola sia a 4,5 V, sopra il primo gradino.

## hint:second-step-low

La seconda uscita dovrebbe essere alta. Controlla che la manopola sia a 4,5 V, sopra il secondo gradino.

## hint:third-step-high

La terza uscita dovrebbe essere bassa. Il suo gradino è a 5,4 V, sopra la manopola. Controlla che la **Posizione della manopola** sia a metà.

## deeper:four-in-one

Un quadruplo operazionale è fatto di quattro operazionali in un solo chip, che condividono gli stessi due piedini di alimentazione. Qui nessuno ha retroazione, quindi ognuno è un comparatore. Le loro uscite vanno alte quando la manopola è sopra il loro gradino. La scala divide 9 V in gradini da 1,8 V, quindi i gradini sono a 1,8, 3,6, 5,4 e 7,2 V.
