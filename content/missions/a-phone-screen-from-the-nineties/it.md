## title

Uno schermo di telefono degli anni Novanta

## summary

Lo schermo Nokia 5110 è minuscolo, grigio e molto economico. Funziona a 3,3 V, quindi alimentalo dal pin 3,3 V della scheda e mostra un titolo.

## complete

Il vecchio schermo di telefono funziona. Ha 84 punti in larghezza e 48 in altezza, e funziona solo a 3,3 V. Il suo pin della retroilluminazione è un LED, quindi condivide gli stessi 3,3 V.

## step:add-power

La scheda ha un Programma in **C** che scrive un titolo. Seleziona la scheda per leggerlo.

Aggiungi lo schermo **Nokia 5110**. Collega **GND** a **GND**. Collega **VCC** e **LIGHT** al pin **3V3** della scheda, non a **5V**. Poi i cinque fili di segnale. **SCK** va a **D13** e **MOSI** a **D11**. **CS** va a **D4**, **DC** a **D5** e **RES** a **D3**.

## step:run-it

Premi **Avvia**. Appare il titolo, con una riga sotto.

## tip:run-it

Premi **Avvia** e guarda lo schermo.

## hint:needs-screen

Trascina uno schermo **Nokia 5110** dal cassetto **Parti**.

## hint:screen-not-powered

Lo schermo ha bisogno di **GND** su **GND**, e di **VCC** e **LIGHT** entrambi su **3V3**.

## hint:screen-not-wired

Controlla i cinque fili di segnale: **SCK** a **D13**, **MOSI** a **D11**, **CS** a **D4**, **DC** a **D5** e **RES** a **D3**.

## hint:screen-blank

Lo schermo non mostra ancora nessun titolo. Ha bisogno di **3V3**, non di **5V**, quindi controlla i suoi fili di alimentazione. Poi premi **Avvia**.

## deeper:voltage

Il chip 5110 è fatto per 3,3 V. A 5 V può danneggiarsi. Questa scheda dà 5 V anche sui suoi pin di segnale, cosa che i costruttori veri risolvono con resistori che abbassano il segnale. Il simulatore è più gentile della realtà.
