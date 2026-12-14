## title

Ascoltare con le cuffie

## summary

Auricolari e cuffie sono così sensibili che basta un segnale debole. Un resistore protegge il 555.

## complete

Riesci a sentire la nota nelle tue cuffie. Il resistore da 1 kΩ tiene bassa la corrente, circa 5 mA, più che sufficiente per una bobina di cuffia da 16 Ω. Un cicalino resterebbe muto con così poco. Una bobina così leggera suona anche con una piccola spinta.

## step:add-resistor

Il timer 555 è pronto e fa una nota. Aggiungi un **resistore** dall’uscita del timer (piedino 3) a una colonna libera. Il suo valore da 1 kΩ va benissimo.

## step:add-phones

Aggiungi le **cuffie** dal piedino libero del resistore alla guida −. Va bene anche un **auricolare**. Il piedino + va al resistore. Premi **Avvia**.

## hint:needs-resistor

Trascina un **resistore** dal cassetto **Parti**. Il suo valore è 1 kΩ.

## hint:short-circuit

I lati + e − sono collegati direttamente. Rimuovi il filo che li collega.

## hint:resistor-not-on-output

Un piedino del resistore deve stare nella stessa colonna dell’uscita del timer, il piedino 3.

## hint:needs-phones

Trascina le **cuffie** o un **auricolare** dal cassetto **Parti**.

## hint:phones-not-in-chain

La catena deve andare così: piedino 3, il resistore, il piedino + delle cuffie, il piedino − delle cuffie, la guida −.

## hint:keep-running

Lascia il circuito in funzione ancora un po’.

## hint:no-sound

Non passa quasi corrente. Controlla i piedini delle cuffie e il resistore.

## hint:stuck-on

La corrente passa sempre. Controlla che il timer abbia il suo condensatore.

## deeper:sensitive-coil

Le cuffie sono da 16 Ω e un auricolare è circa da 32 Ω. Con il resistore da 1 kΩ la corrente è

$$ I ≈ 4.5 V / (1000 + 16) Ω ≈ 4.4 mA $$

La tensione sulle cuffie è solo di circa 70 mV. Una bobina così leggera muove un minuscolo cono, ed è tutto ciò che serve al tuo orecchio.
