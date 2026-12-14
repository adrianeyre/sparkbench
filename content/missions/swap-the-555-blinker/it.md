## title

Cambia il lampeggiatore 555

## summary

Quattro chip 555 diversi fanno lo stesso lavoro. Usane uno qualsiasi per far lampeggiare un LED.

## complete

Il tuo LED lampeggia. Il timer carica il condensatore attraverso entrambi i resistori, poi lo scarica attraverso uno solo, e l'uscita commuta ogni volta. Un 555, un ICM7555, un TLC555 o un LMC555 farebbero tutti questo lavoro. I CMOS richiedono molta meno corrente.

## step:add-timer

Due resistori e un condensatore sono pronti per il timer. Aggiungi un **timer 555**. Un **555** semplice è un buon inizio. Vanno bene anche un **ICM7555**, un **TLC555** o un **LMC555**. Il pin 1 va al filo nero. I pin 4 e 8 vanno al filo rosso. I pin 2 e 6 vanno vicino al piedino + del condensatore.

## step:add-led

Aggiungi un **LED** dal resistore da 470 Ω sull'uscita del timer (pin 3) al filo nero. Il suo piedino lungo è rivolto verso il resistore. Premi **Avvia** e guardalo lampeggiare per qualche secondo.

## hint:needs-timer

Trascina un timer 555 dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:no-power

Il pin 8 deve condividere una colonna con il filo rosso.

## hint:no-ground

Il pin 1 deve condividere una colonna con il filo nero.

## hint:threshold-not-on-capacitor

Il pin 6 (soglia) deve condividere una colonna con il piedino + del condensatore.

## hint:trigger-not-on-threshold

Il pin 2 (trigger) deve essere unito al pin 6 (soglia) con un Filo.

## hint:needs-led

Trascina un LED dal cassetto **Parti**.

## hint:led-not-on-output

Il LED deve formare una catena con il resistore da 470 Ω, dall'uscita del timer (pin 3) al filo nero. Il suo piedino lungo va vicino al resistore.

## hint:keep-running

Lascialo in funzione per un paio di secondi così lo vedi lampeggiare.

## hint:never-on

Il LED non si è acceso. Controlla che il suo piedino lungo sia vicino al resistore.

## hint:never-off

Il LED resta acceso. Controlla il condensatore e che i pin 2 e 6 siano uniti.

## deeper:cmos-timers

Il 555 semplice è un chip bipolare. L'ICM7555, il TLC555 e l'LMC555 sono CMOS. Fissano gli stessi tempi, con la stessa matematica:

$$ f = 1.44 / ((R_1 + 2 R_2) × C) $$

Qui fa 1,44 ÷ (21 000 × 0,00001), circa 6,9 lampeggi al secondo. I chip CMOS assorbono correnti minuscole, quindi possono usare resistori enormi e condensatori piccoli per tempi lenti. Inoltre le loro uscite arrivano fino alla tensione di alimentazione.
