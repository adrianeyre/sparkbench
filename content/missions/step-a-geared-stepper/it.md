## title

Fai avanzare un motore passo-passo con riduttore

## summary

Un piccolo motore passo-passo 28BYJ-48 ha bisogno di più corrente di quella che dà un piedino della scheda. Una scheda driver ULN2003 lo fa avanzare per te.

## complete

Il tuo motore passo-passo fa un giro completo, poi mezzo giro indietro. La scheda manda quattro piedini in uno schema. Il driver ULN2003 potenzia ognuno, così le bobine del motore ricevono abbastanza corrente. I quattro LED sul driver si accendono a turno mentre il motore avanza. Gli ingranaggi dentro il motore trasformano 2048 passi in un giro dell’albero.

## step:add-driver

Aggiungi una **scheda driver ULN2003**. I suoi piedini da IN1 a IN4 vanno ai piedini 8, 9, 10 e 11 della scheda. Il suo piedino VCC va vicino al filo rosso e il suo piedino GND vicino al filo nero.

## step:add-motor

Aggiungi un **motore passo-passo 28BYJ-48**. I suoi quattro fili di bobina vanno ai quattro piedini di uscita del driver: blu, rosa, giallo e arancione. Il suo filo rosso va al binario +. Premi **Avvia**: il motore fa un giro, poi mezzo giro indietro.

## hint:needs-driver

Trascina una **scheda driver ULN2003** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:in1-not-on-pin

IN1 del driver deve stare nella stessa colonna del piedino 8 della scheda.

## hint:in4-not-on-pin

IN4 del driver deve stare nella stessa colonna del piedino 11 della scheda.

## hint:vcc-not-to-plus

VCC del driver deve stare nella stessa colonna del filo rosso.

## hint:gnd-not-to-minus

GND del driver deve stare nella stessa colonna del filo nero.

## hint:needs-motor

Trascina un **motore passo-passo 28BYJ-48** dal cassetto **Parti**.

## hint:red-not-to-plus

Il filo rosso del motore deve collegarsi al binario +.

## hint:blue-not-on-driver

Il filo blu del motore deve stare nella stessa colonna di OUT4 del driver.

## hint:orange-not-on-driver

Il filo arancione del motore deve stare nella stessa colonna di OUT1 del driver.

## hint:program-silent

Premi **Avvia** e aspetta un attimo che la scheda avvii il suo Programma.

## deeper:why-a-driver

Ogni bobina di questo motore assorbe circa 100 mA. Un piedino della scheda ne dà circa 20 mA, quindi da solo non ce la fa. L’ULN2003 contiene sette interruttori a transistor Darlington. Ognuno lascia che una piccola corrente di piedino comandi una grande corrente di bobina. I piccoli LED sulla scheda mostrano quali bobine sono accese.

## deeper:gearing

Il motore passo-passo fa 32 passi per un giro. Un riduttore interno lo rallenta di 64 volte. Quindi l’albero ha bisogno di 2048 passi per un giro. Gira piano, ma con buona forza.
