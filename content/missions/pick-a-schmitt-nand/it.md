## title

Scegli una NAND Schmitt

## summary

Un lampeggiatore con NAND Schmitt che funziona solo finché il suo interruttore è acceso.

## complete

L’interruttore è l’abilitazione della porta. Con l’interruttore acceso, la NAND si comporta da invertitore e il lampeggiatore funziona. Con l’interruttore spento, l’uscita resta alta e il LED resta spento. Il 74HC132 e il CD4093 funzionano entrambi così.

## step:add-chip

Un **interruttore a levetta** e il suo resistore da 10 kΩ sono pronti. Aggiungi un chip **porta NAND Schmitt** attraverso lo spazio centrale, vicino all’interruttore. Va bene uno qualsiasi dei due: un 74HC132 o un CD4093.

## step:add-timing

Aggiungi un **resistore** da 47 kΩ dall’uscita della porta al suo secondo ingresso. Aggiungi un **condensatore** da 10 µF da quell’ingresso al lato −, con la gamba + sull’ingresso. Aggiungi un **LED** blu e un **resistore** da 330 Ω dal lato + all’uscita. Seleziona l’interruttore e spunta **Interruttore acceso**. Premi **Avvia**.

## hint:needs-gate

Trascina il chip NAND Schmitt dal cassetto **Parti** allo spazio centrale.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:needs-resistor

Trascina i resistori dal cassetto **Parti**.

## hint:needs-capacitor

Trascina un condensatore dal cassetto **Parti**.

## hint:needs-led

Trascina un LED dal cassetto **Parti**.

## hint:keep-running

Lascialo andare un paio di secondi per vederlo lampeggiare.

## hint:never-on

Il LED non si è acceso. **Interruttore acceso** è spuntato e il LED è rivolto nel verso giusto?

## hint:never-off

Il LED resta acceso. Controlla che il resistore e il condensatore siano impostati su 47 kΩ e 10 µF.

## deeper:enable

Una porta NAND con un ingresso tenuto alto si comporta come una porta NOT. Con quell’ingresso basso, l’uscita resta bloccata alta. Quindi il secondo ingresso è una **abilitazione**: lascia andare il clock, oppure lo ferma.
