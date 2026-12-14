## title

Attivare un modulo sonoro

## summary

Alcuni moduli aspettano un trigger. La pressione di un pulsante fa suonare una volta un modulo di effetti sonori o una batteria.

## complete

Il modulo suona una volta quando premi il pulsante. Finché il pulsante è su, un resistore debole dentro il modulo tiene TRIG a 0 V. Premere il pulsante collega TRIG a +, quindi va alto, e il modulo avvia il suo suono. Un campanello a carillon, una batteria, un pad cassa o un modulo laser funzionano tutti allo stesso modo.

## step:add-module

Aggiungi un **modulo sonoro a trigger**. Un **Modulo effetti sonori** è un buon inizio. Vanno bene anche un **Campanello a carillon**, un **Modulo batteria**, un **Pad cassa** o un **Modulo suono laser**. Il suo piedino VCC va al filo rosso e il suo piedino GND al filo nero. Per ora lascia il suo piedino TRIG in una colonna a parte.

## step:add-button

Aggiungi un **pulsante** dal filo rosso al piedino TRIG del modulo. Premi **Avvia**, poi seleziona il pulsante e usa **Tieni premuto**.

## hint:needs-module

Trascina un **modulo sonoro a trigger** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono collegati direttamente. Rimuovi il filo che li collega.

## hint:module-power

Il piedino VCC del modulo deve stare nella stessa colonna del filo rosso.

## hint:module-ground

Il piedino GND del modulo deve stare nella stessa colonna del filo nero.

## hint:needs-button

Trascina un **pulsante** dal cassetto **Parti**.

## hint:trigger-low

Il trigger è ancora basso. Tieni premuto il pulsante con **Tieni premuto** e controlla che colleghi + al piedino TRIG.

## deeper:edge-trigger

Questi moduli partono sul fronte di salita, l’istante in cui TRIG passa da basso ad alto. Poi suonano fino alla fine, anche se lasci subito. Il resistore debole all’interno tiene TRIG a 0 V, quindi l’ingresso non fluttua mai e il modulo non suona mai da solo.
