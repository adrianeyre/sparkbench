## title

Barre di colore su un piccolo TFT

## summary

Il TFT da 1,8 pollici mostra i colori. Collegalo e disegna tre barre: rossa, verde e blu.

## complete

Tre barre di colore. Ogni punto riceve 16 bit: cinque per il rosso, sei per il verde e cinque per il blu. Qualsiasi piccolo TFT con questi collegamenti fa lo stesso lavoro, e cambia solo la libreria del Programma.

## step:add-power

La scheda ha un Programma in **C** che disegna le barre. Seleziona la scheda per leggerlo.

Aggiungi il **TFT da 1,8"**. Ogni TFT del cassetto **Parti** ha questi stessi pin, ma usa questo. Collega **GND** a **GND**. Collega **VCC** e **LED** (la retroilluminazione) a **5V**. Poi i cinque fili di segnale. **SCK** va a **D13** e **MOSI** a **D11**. **CS** va a **D10**, **DC** a **D9** e **RESET** a **D8**.

## step:run-it

Premi **Avvia**. Compaiono tre barre di colore: rossa, verde e blu.

## tip:run-it

Premi **Avvia** e guarda il TFT.

## hint:needs-tft

Trascina un **TFT da 1,8"** dal cassetto **Parti**.

## hint:tft-not-powered

Il TFT ha bisogno di **GND** su **GND**, e di **VCC** e **LED** entrambi su **5V**.

## hint:tft-not-wired

Controlla i cinque fili di segnale: **SCK** a **D13**, **MOSI** a **D11**, **CS** a **D10**, **DC** a **D9** e **RESET** a **D8**.

## hint:tft-blank

Lo schermo non mostra ancora le barre. Controlla che **SCK** e **MOSI** non siano scambiati, poi premi **Avvia**.

## deeper:rgb565

Un punto colorato è fatto di 16 bit: 5 per il rosso, 6 per il verde e 5 per il blu. Il verde riceve il bit in più perché i nostri occhi distinguono meglio i verdi. Si ottengono 65.536 colori.
