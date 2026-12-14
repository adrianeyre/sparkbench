## title

Una cornice sul grande OLED

## summary

L’OLED da 1,3 pollici sembra quelli piccoli, ma dentro ha un chip diverso. Collegalo e disegna una cornice, un cerchio e un’etichetta.

## complete

L’immagine sta al centro. Lo schermo ha un chip SH1106, quindi il Programma usa la libreria SH1106. La libreria più vecchia disegnerebbe la stessa immagine un po’ spostata da un lato.

## step:add-oled

La scheda ha un Programma in **C** che disegna una cornice e un cerchio. Seleziona la scheda per leggerlo.

Aggiungi lo **Schermo OLED da 1,3" (SH1106)**. Collega **GND** a **GND**, **VCC** a **5V**, **SDA** ad **A4** e **SCL** ad **A5**.

## step:run-it

Premi **Avvia**. La cornice si adatta allo schermo, con il cerchio e la parola **SH1106** al centro.

## tip:run-it

Premi **Avvia** e guarda l’OLED.

## hint:needs-oled

Trascina uno **Schermo OLED da 1,3" (SH1106)** dal cassetto **Parti**.

## hint:oled-not-wired

L’OLED ha bisogno di quattro fili: **GND** a **GND**, **VCC** a **5V**, **SDA** ad **A4** e **SCL** ad **A5**.

## hint:oled-blank

Lo schermo non mostra ancora l’etichetta. Controlla che **SDA** e **SCL** non siano scambiati, poi premi **Avvia**.

## deeper:chips

Il chip SSD1306 ha 128 colonne di memoria. L’SH1106 ne ha 132, e lo schermo mostra le 128 centrali. Un Programma per il chip sbagliato parte due colonne troppo presto, quindi l’immagine si sposta. Ecco perché il Programma nomina il suo chip.
