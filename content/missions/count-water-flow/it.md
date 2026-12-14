## title

Contare il flusso d’acqua

## summary

La piccola ruota di un sensore di flusso d’acqua fa un impulso a ogni giro. Una scheda conta gli impulsi per trovare il flusso.

## complete

Il tuo misuratore di flusso funziona. L’acqua fa girare una ruota nell’YF-S201, e un sensore all’interno fa un impulso a ogni giro. La scheda conta gli impulsi con un interrupt sul pin 2. Fa 7,5 impulsi al secondo per ogni litro al minuto, quindi la scheda divide per stampare il flusso.

## step:add-led

Il **sensore di flusso d’acqua (YF-S201)** è già sul Banco, collegato alla scheda: OUT a **D2**. Aggiungi un **LED** rosso e un resistore da 220 Ω per mostrare l’acqua che scorre. Il resistore va dal pin **D13** della scheda al piedino lungo del LED. Il piedino corto va vicino al filo nero.

## step:turn-on-the-tap

Premi **Avvia** e apri il **Monitor seriale**. Seleziona il sensore e alza il **Flusso d’acqua** a 6 L/min. La scheda stampa il flusso e il LED si accende finché scorre l’acqua.

## tip:turn-on-the-tap

Premi **Avvia**, poi seleziona il sensore e alza il **Flusso d’acqua**.

## hint:needs-led

Trascina un **LED** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:out-not-on-d2

Il filo OUT del sensore deve arrivare al pin **D2** della scheda. È già collegato: non spostarlo.

## hint:led-not-on-d13

Il resistore e il LED devono formare una catena dal piedino **D13** della scheda al filo nero. Il piedino lungo del LED guarda verso il resistore.

## hint:no-flow

La scheda non ha ancora contato 6 L/min. Premi **Avvia** e aspetta qualche secondo.

## hint:led-lit

La corrente dei LED non è ancora giusta.

## hint:tap-closed

Il LED è spento. Seleziona il sensore e alza il **Flusso d’acqua** mentre il Circuito è in funzione.

## deeper:hall-wheel

Sulla ruota dentro il sensore c’è un magnete. Un chip a effetto Hall sente che passa una volta a ogni giro e fa un impulso. Contare gli impulsi è un lavoro per un interrupt: la scheda ferma per un attimo ciò che sta facendo per aggiungerne uno.
