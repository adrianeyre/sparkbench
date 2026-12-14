## title

Buchstaben auf einer Segmentanzeige

## summary

Sieben Segmente können nur wenige Buchstaben zeichnen. Eine 14-Segment-Anzeige kann echte Wörter buchstabieren. Bring sie dazu, COOL zu sagen.

## complete

Die Anzeige buchstabiert COOL. Vierzehn Segmente pro Zeichen reichen für das ganze Alphabet, und ein kleiner Chip auf der Rückseite, der HT16K33, nimmt die Buchstaben über I2C entgegen.

## step:add-display

Das Board hat ein **C**-Programm, das vier Buchstaben schreibt. Wähle das Board aus, um es zu lesen.

Füge die **14-Segment-Anzeige** hinzu. Verbinde **GND** mit **GND**, **VCC** mit **5V**, **SDA** mit **A4** und **SCL** mit **A5**.

## step:run-it

Drücke **Start**. Die Anzeige buchstabiert **COOL**. Ändere einen Buchstaben im Programm und starte es noch einmal.

## tip:run-it

Drücke **Start** und lies die Anzeige ab.

## hint:needs-display

Ziehe eine **14-Segment-Anzeige** aus der Schublade **Bauteile**.

## hint:display-not-wired

Die Anzeige braucht vier Drähte: **GND** an **GND**, **VCC** an **5V**, **SDA** an **A4** und **SCL** an **A5**.

## hint:display-dark

Die Anzeige ist dunkel. Prüfe, dass **SDA** und **SCL** nicht vertauscht sind. Das Programm sucht sie unter der Adresse 0x70, lass also ihre Einstellung **Adresse** in Ruhe.

## deeper:address

Bei I2C hat jedes Bauteil eine Adresse, wie eine Hausnummer. Diese Anzeige beginnt bei 0x70, und ihre Lötpads können sie bis auf 0x77 verschieben. Das Programm muss nach der richtigen Nummer fragen, sonst antwortet niemand.
