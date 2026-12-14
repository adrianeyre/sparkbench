## title

Scegli un altoparlante

## summary

Un altoparlante è una bobina di filo. Uno da 4 Ω, 8 Ω o 16 Ω ha bisogno di un resistore perché il 555 possa pilotarlo.

## complete

Il tuo altoparlante suona una nota. Il resistore da 100 Ω limita la corrente, così il timer può pilotare la bobina. Un altoparlante da 4 Ω assorbirebbe più corrente, e uno da 16 Ω meno, perché la bobina è l’unica cosa che la limita. La dimensione dell’altoparlante cambia quanto suona forte, non quanto è acuta la nota.

## step:add-resistor

Il timer 555 è pronto e produce una nota. Aggiungi un **resistore** dall’uscita del timer (piedino 3) a una colonna libera. Selezionalo e imposta la **Resistenza** su 100 Ω.

## step:add-speaker

Aggiungi un **altoparlante** dal piedino libero del resistore alla linea −. Un **altoparlante (16 Ω)** è un buon inizio. Vanno bene anche un **altoparlante (4 Ω)**, un **mini altoparlante** o l’altoparlante semplice. Il suo piedino + va al resistore. Premi **Avvia**.

## hint:needs-resistor

Trascina un **resistore** dal cassetto **Parti** e impostalo su 100 Ω.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:resistor-not-on-output

Un piedino del resistore deve condividere una colonna con l’uscita del timer, piedino 3.

## hint:needs-speaker

Trascina un **altoparlante** dal cassetto **Parti**.

## hint:speaker-not-in-chain

La catena deve essere: piedino 3, il resistore, il piedino + dell’altoparlante, il piedino − dell’altoparlante, la linea −.

## hint:keep-running

Lascia il circuito in funzione ancora un po’.

## hint:no-sound

Nell’altoparlante scorre pochissima corrente. Controlla i piedini dell’altoparlante e il resistore.

## hint:stuck-on

La corrente scorre sempre. Controlla che il timer abbia il suo condensatore.

## deeper:coil-and-resistor

In DC un altoparlante è solo la sua bobina. Il resistore da 100 Ω e la bobina da 16 Ω sono in serie, quindi quando l’uscita è alta

$$ I ≈ 4.3 V / (100 + 16) Ω ≈ 37 mA $$

Un altoparlante da 4 Ω assorbirebbe circa 41 mA qui. Il resistore fa la maggior parte della limitazione, quindi una piccola bobina da sola assorbirebbe troppa corrente dal timer.
