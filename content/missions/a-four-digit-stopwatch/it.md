## title

Un cronometro a quattro cifre

## summary

Conta minuti e secondi su un display a quattro cifre, con i due punti al centro. Ha solo due fili di segnale.

## complete

Il cronometro conta. I due fili sembrano I2C, ma non lo sono: il chip TM1637 ha un proprio segnale semplice, quindi vanno bene due pin qualsiasi della scheda.

## step:add-display

La scheda ha un Programma in **C** che conta i secondi da quando è partita. Seleziona la scheda per leggerlo.

Aggiungi il **display a 4 cifre TM1637**. Collega **GND** a **GND**, **VCC** a **5V**, **CLK** a **D2** e **DIO** a **D3**.

## step:run-it

Premi **Avvia**. Le cifre contano in avanti, con i due punti tra i minuti e i secondi.

## tip:run-it

Premi **Avvia** e guarda le cifre.

## hint:needs-display

Trascina un **display a 4 cifre TM1637** dal cassetto **Parti**.

## hint:display-not-wired

Il display ha bisogno di quattro fili: **GND** a **GND**, **VCC** a **5V**, **CLK** a **D2** e **DIO** a **D3**.

## hint:display-dark

Il display è spento. Controlla che **CLK** e **DIO** non siano scambiati, poi premi **Avvia**.

## deeper:segments

Ogni cifra è fatta di sette segmenti, più un punto. Il chip tiene accesi per te tutti i segmenti, una cifra alla volta, molto in fretta. La scheda invia solo un numero ogni tanto. I due punti sono solo un segmento in più, acceso da un bit del numero.
