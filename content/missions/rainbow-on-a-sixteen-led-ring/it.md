## title

Un arcobaleno su un anello da 16 LED

## summary

Trasforma un anello di 16 LED indirizzabili in un arcobaleno che gira. Un solo filo dati stabilisce il colore di ogni LED.

## complete

L’arcobaleno gira. Ogni LED passa i dati al successivo, quindi un solo filo li raggiunge tutti e sedici. Qualsiasi parte con LED indirizzabili funziona allo stesso modo: cambia solo il numero di LED.

## step:add-ring

Un alimentatore USB porta 5 V al binario rosso, e la scheda prende la sua energia da lì. La scheda ha un Programma in **C** che fa un arcobaleno. Seleziona la scheda per leggerlo.

Aggiungi l’**anello LED RGB (16 LED)**, con un **resistore da 330 Ω** da **D6** al suo **DIN**. Aggiungi un **condensatore da 1000 µF** tra i binari. Collega **VCC** dell’anello a **+** e **GND** a **−**.

## step:run-it

Premi **Avvia**. Tutti e sedici i LED si accendono, in tutti i colori dell’arcobaleno, e i colori girano intorno all’anello.

## tip:run-it

Premi **Avvia** e guarda l’anello.

## hint:needs-ring

Trascina un **anello LED RGB (16 LED)** dal cassetto **Parti**.

## hint:ring-not-powered

L’anello ha bisogno di **VCC** sul binario rosso **+** e di **GND** sul binario blu **−**.

## hint:needs-capacitor

Aggiungi un **condensatore da 1000 µF** tra i binari: **+** a **+**, **−** a **−**.

## hint:ring-dark

L’anello resta spento. Controlla che il **resistore da 330 Ω** vada da **D6** a **DIN**, non a **DOUT**. Poi premi **Avvia**.

## deeper:hue

Il Programma sceglie un colore per ogni LED in base alla sua tonalità, un numero da 0 a 255 che gira intorno alla ruota dei colori. Il LED 0 riceve il numero di partenza e ogni LED successivo ne riceve 16 in più. A ogni giro il numero di partenza avanza un po’, e l’arcobaleno gira.
