## title

Una barra che segue una manopola

## summary

Una striscia di 8 LED indirizzabili forma un grafico a barre. Più giri la manopola, più LED si accendono.

## complete

La barra segue la manopola. La striscia è una lunga catena di LED su un solo filo dei dati. Le strisce più lunghe funzionano allo stesso modo, ma richiedono molta più corrente dall’alimentazione.

## step:add-strip

Un alimentatore USB porta 5 V alla guida rossa, e una manopola è già collegata ad **A0**. La scheda ha un Programma in **C** che accende una barra. Seleziona la scheda per leggerlo.

Aggiungi la **striscia LED RGB**, con un **resistore da 330 Ω** da **D6** al suo **DIN**. Aggiungi un **condensatore da 1000 µF** tra le guide. Collega **VCC** della striscia a **+** e **GND** a **−**.

## step:turn-it

Premi **Avvia**. Con la manopola a metà, circa metà dei LED si accende in una barra verde. Gira la manopola su e giù: la barra cresce e si riduce.

## tip:turn-it

Premi **Avvia**, poi gira la manopola.

## hint:needs-strip

Trascina una **striscia LED RGB** dal cassetto **Parti**.

## hint:strip-not-powered

La striscia ha bisogno di **VCC** sulla guida rossa **+** e di **GND** sulla guida blu **−**.

## hint:needs-capacitor

Aggiungi un **condensatore da 1000 µF** tra le guide: **+** a **+**, **−** a **−**.

## hint:strip-dark

Sono accesi troppo pochi LED. Controlla che il piedino centrale della manopola vada ad **A0**. Controlla che il **resistore da 330 Ω** vada da **D6** a **DIN**, non a **DOUT**.

## deeper:current

Ogni LED può prendere circa 60 mA al bianco pieno. Otto LED potrebbero prendere quasi mezzo ampere, e una striscia da 60 LED potrebbe prendere 3,6 A. Il Programma imposta una luminosità bassa, e le strisce lunghe hanno bisogno di un proprio alimentatore, non della scheda.
