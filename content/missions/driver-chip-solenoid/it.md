## title

Azionare un solenoide con un chip

## summary

Un ULN2803 contiene otto interruttori a transistor e i diodi che li proteggono. Un ingresso tira dentro un solenoide da 12 V.

## complete

Hai tenuto premuto il pulsante e il solenoide si è attratto. L’ULN2803 è una matrice di otto interruttori Darlington. Ognuno può tirare un grande carico verso la linea −. Il suo pin COM collega diodi integrati a +, così il picco di tensione del solenoide quando si spegne viene catturato. Non ti serviva nessun diodo in più.

## step:add-driver

Aggiungi un **chip driver ULN2803**. Mettilo sull’incavo centrale. Il suo Pin 1 va vicino al resistore da 10 kΩ. Il suo Pin 9 va vicino al filo nero. Il suo pin COM, il Pin 10, va vicino al filo rosso.

## step:add-solenoid

Aggiungi un **solenoide**. Uno da **12 V** va bene per questa alimentazione. Un piedino va vicino al filo rosso. L’altro va al Pin 18 del chip. Premi **Avvia**, seleziona il pulsante e usa **Tieni premuto**: il solenoide si attrae.

## hint:needs-driver

Trascina un **driver ULN2803** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:input-not-on-resistor

Il Pin 1 deve stare nella stessa colonna del resistore da 10 kΩ.

## hint:ground-not-low

Il Pin 9 deve stare nella stessa colonna del filo nero.

## hint:com-not-high

Il Pin 10 (COM) deve stare nella stessa colonna del filo rosso.

## hint:needs-solenoid

Trascina un **solenoide** dal cassetto **Parti**.

## hint:solenoid-not-to-plus

Un piedino del solenoide deve stare nella stessa colonna del filo rosso.

## hint:solenoid-not-on-chip

L’altro piedino del solenoide deve stare nella stessa colonna del Pin 18 del chip.

## hint:solenoid-current

Il solenoide non riceve ancora la corrente giusta.

## hint:solenoid-off

Il solenoide è fermo. Seleziona il pulsante e usa **Tieni premuto**. Controlla che il Pin 9 e il Pin 10 del chip siano collegati.

## deeper:arrays-of-switches

L’ULN2003 contiene sette di questi interruttori e l’ULN2803 ne contiene otto. Usane uno per un carico grande, o tutti per una fila di carichi: relè, lampade o le bobine di un motore passo-passo. Ogni uscita può assorbire circa 500 mA.
