## title

Guasti nei chip logici

## summary

Contatori, flip-flop, buffer e optoaccoppiatori hanno ognuno un errore. Trovalo.

## question:counter-clear-high

Il clock lampeggia, ma i LED del contatore non cambiano mai. Quale filo è sbagliato?

## hint:counter-clear-high

L'ingresso di azzeramento di un contatore deve restare basso perché conti.

## explain:counter-clear-high

Il filo in più tiene alto l'ingresso di azzeramento del contatore. Un contatore tenuto in azzeramento non può contare: le sue uscite restano basse.

## question:counter-unpowered

Il clock lampeggia, ma i LED del contatore restano spenti. Quale filo è sbagliato?

## hint:counter-unpowered

Il pin 14 è l'alimentazione + del chip.

## explain:counter-unpowered

Il filo verso il pin 14 è spostato di una colonna, quindi il contatore non ha alimentazione.

## question:flip-flop-no-feedback

Il flip-flop dovrebbe far lampeggiare il suo LED a metà della velocità del clock. Il LED resta spento. Quale filo è il problema?

## hint:flip-flop-no-feedback

L'uscita Q̄ torna indietro sull'ingresso D.

## explain:flip-flop-no-feedback

Il filo da D (pin 2) è fuori dalla sua fila. Senza nulla su D, il flip-flop non commuta.

## question:flip-flop-ground-wrong

Il clock giallo lampeggia, ma il LED del flip-flop resta spento. Quale filo è sbagliato?

## hint:flip-flop-ground-wrong

Il pin 7 è l'alimentazione − del chip.

## explain:flip-flop-ground-wrong

Il filo dal pin 7 va alla linea +. Entrambi i pin di alimentazione sono a +, quindi il flip-flop non ha alimentazione.

## question:schmitt-nand-disabled

Questo lampeggiatore con NAND Schmitt dovrebbe far lampeggiare il suo LED. Il LED resta spento. Quale componente è impostato male?

## hint:schmitt-nand-disabled

L'interruttore abilita la porta.

## explain:schmitt-nand-disabled

L'interruttore di abilitazione è spento. Con un ingresso basso, l'uscita del NAND resta alta, quindi il clock non gira.

## question:buffer-unpowered

Il sensore legge chiaro, ma il LED del buffer resta spento. Quale filo è sbagliato?

## hint:buffer-unpowered

Il pin 1 è l'alimentazione + di questo chip.

## explain:buffer-unpowered

Il filo verso il pin 1 è spostato di una colonna, quindi il buffer non ha alimentazione.

## question:buffer-led-backwards

L'uscita di un buffer 74HC4050 è alta, ma il suo LED resta spento. Cosa c'è che non va?

## hint:buffer-led-backwards

Controlla da che parte è rivolto il LED.

## explain:buffer-led-backwards

Il LED è nel verso sbagliato, quindi non passa corrente.

## question:opto-input-open

L'interruttore è acceso, ma il LED dell'optoaccoppiatore resta spento. Quale filo è il problema?

## hint:opto-input-open

Il LED interno del chip ha bisogno di una via di ritorno verso −.

## explain:opto-input-open

Il filo dal catodo del chip (pin 2) a − è fuori dalla sua fila. Il LED interno non ha un percorso di ritorno, quindi non si accende mai e niente attraversa lo spazio.

## question:opto-weak-input

L'interruttore è acceso, ma il LED di uscita di questo 4N35 è quasi spento. Quale componente ha il valore sbagliato?

## hint:opto-weak-input

Leggi il valore del resistore d'ingresso.

## explain:opto-weak-input

Il resistore d'ingresso è da 1 MΩ, quindi nel LED interno del chip scorrono solo pochi µA. Quasi nessuna luce attraversa lo spazio.
