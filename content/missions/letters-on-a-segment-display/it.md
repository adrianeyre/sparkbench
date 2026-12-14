## title

Lettere su un display a segmenti

## summary

Sette segmenti possono disegnare solo poche lettere. Un display a 14 segmenti può comporre parole vere. Fagli dire COOL.

## complete

Il display compone COOL. Quattordici segmenti per carattere bastano per tutto l’alfabeto, e un piccolo chip sul retro, l’HT16K33, riceve le lettere via I2C.

## step:add-display

La scheda ha un programma in **C** che scrive quattro lettere. Seleziona la scheda per leggerlo.

Aggiungi il **display a 14 segmenti**. Collega **GND** a **GND**, **VCC** a **5V**, **SDA** ad **A4** e **SCL** ad **A5**.

## step:run-it

Premi **Avvia**. Il display compone **COOL**. Cambia una lettera nel programma e avvialo di nuovo.

## tip:run-it

Premi **Avvia** e leggi il display.

## hint:needs-display

Trascina un **display a 14 segmenti** dal cassetto **Parti**.

## hint:display-not-wired

Il display ha bisogno di quattro fili: **GND** a **GND**, **VCC** a **5V**, **SDA** ad **A4** e **SCL** ad **A5**.

## hint:display-dark

Il display è spento. Controlla che **SDA** e **SCL** non siano scambiati. Il programma lo cerca all’indirizzo 0x70, quindi non toccare la sua impostazione **Indirizzo**.

## deeper:address

Su I2C ogni parte ha un indirizzo, come il numero di una casa. Questo display parte da 0x70, e i suoi pad di saldatura possono spostarlo fino a 0x77. Il programma deve chiedere il numero giusto, altrimenti nessuno risponde.
