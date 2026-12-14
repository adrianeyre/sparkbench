## title

Misuratore a manopola su un piccolo OLED

## summary

Una manopola imposta un numero da 0 a 1023. Mostralo su un OLED sottile alto solo 32 punti, con una barra che si riempie di conseguenza.

## complete

Il piccolo schermo segue la manopola. Qualsiasi OLED con questo cablaggio funzionerebbe: condividono tutti quattro fili, alimentazione, massa, SCL e SDA, e il programma sceglie la dimensione dello schermo.

## step:add-oled

La scheda ha un programma in **C**, e una manopola è già collegata ad **A0**. Seleziona la scheda per leggere il programma.

Aggiungi uno **schermo OLED 128×32**. Va bene qualsiasi piccolo OLED del cassetto **Parti**, ma usa questo. Collega **GND** a **GND**, **VCC** a **5V**, **SDA** ad **A4** e **SCL** ad **A5**.

## step:turn-it

Premi **Avvia**. Il numero e la barra seguono la manopola. Gira la manopola al massimo: la barra riempie lo schermo.

## tip:turn-it

Premi **Avvia**, poi alza la manopola.

## hint:needs-oled

Trascina uno **schermo OLED 128×32** dal cassetto **Parti**.

## hint:oled-not-wired

L’OLED ha bisogno di quattro fili: **GND** a **GND**, **VCC** a **5V**, **SDA** ad **A4** e **SCL** ad **A5**.

## hint:oled-blank

Lo schermo non mostra ancora nulla. Controlla che **SDA** e **SCL** non siano scambiati, poi premi **Avvia**.

## deeper:sizes

L’OLED 128×32 ha 128 punti in larghezza e 32 in altezza: metà dell’altezza del comune 128×64. Usa lo stesso chip e gli stessi quattro fili. Cambia solo il programma: dice 32 invece di 64.
