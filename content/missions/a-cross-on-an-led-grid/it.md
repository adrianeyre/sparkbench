## title

Una croce su una griglia di LED

## summary

Una griglia 8×8 ha 64 LED indirizzabili. Disegna una diagonale rossa e una blu che formino una croce.

## complete

La croce è disegnata. I 64 LED sono in un’unica lunga catena che serpeggia avanti e indietro, quindi una riga su due va al contrario. Una piccola funzione del programma trasforma una x e una y nel posto del LED nella catena.

## step:add-grid

Un alimentatore USB porta 5 V alla guida rossa. La scheda ha un programma in **C** che disegna due diagonali. Seleziona la scheda per leggerlo.

Aggiungi la **Matrice LED RGB 8×8**, con un **resistore da 330 Ω** da **D6** al suo **DIN**. Aggiungi un **condensatore da 1000 µF** tra le guide. Collega **VCC** della griglia a **+** e **GND** a **−**.

## step:run-it

Premi **Avvia**. Una diagonale rossa e una blu si incrociano al centro. Sedici LED sono accesi.

## tip:run-it

Premi **Avvia** e guarda la griglia.

## hint:needs-grid

Trascina una **Matrice LED RGB 8×8** dal cassetto **Parti**.

## hint:grid-not-powered

La griglia ha bisogno di **VCC** sulla guida rossa **+** e di **GND** sulla guida blu **−**.

## hint:needs-capacitor

Aggiungi un **condensatore da 1000 µF** tra le guide: **+** a **+**, **−** a **−**.

## hint:grid-dark

La griglia è spenta. Controlla che il **resistore da 330 Ω** vada da **D6** a **DIN**, non a **DOUT**. Poi premi **Avvia**.

## deeper:snake

Cablare la catena a serpentina risparmia fili lunghi: la fine di una riga è proprio accanto all’inizio della successiva. Il costo è nel programma. Sulle righe dispari il numero del LED va da destra a sinistra, quindi la funzione conta all’indietro dalla fine della riga.
