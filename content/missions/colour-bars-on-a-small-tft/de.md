## title

Farbbalken auf einem kleinen TFT

## summary

Das 1,8-Zoll-TFT zeigt Farbe. Verdrahte es und zeichne drei Balken: Rot, Grün und Blau.

## complete

Drei Farbbalken. Jeder Punkt bekommt 16 Bit: fünf für Rot, sechs für Grün und fünf für Blau. Jedes kleine TFT mit dieser Verdrahtung macht dasselbe, nur die Bibliothek des Programms ändert sich.

## step:add-power

Die Platine hat ein **C**-Programm, das die Balken zeichnet. Wähle die Platine aus, um es zu lesen.

Setze das **1,8"-TFT** ein. Jedes TFT aus der Schublade **Bauteile** hat dieselben Pins, aber nimm dieses. Verbinde **GND** mit **GND**. Verbinde **VCC** und **LED** (die Hintergrundbeleuchtung) mit **5V**. Dann die fünf Signaldrähte. **SCK** geht an **D13** und **MOSI** an **D11**. **CS** geht an **D10**, **DC** an **D9** und **RESET** an **D8**.

## step:run-it

Drücke **Start**. Drei Farbbalken erscheinen: Rot, Grün und Blau.

## tip:run-it

Drücke **Start** und sieh auf das TFT.

## hint:needs-tft

Ziehe ein **1,8"-TFT** aus der Schublade **Bauteile**.

## hint:tft-not-powered

Das TFT braucht **GND** an **GND**, und **VCC** und **LED** beide an **5V**.

## hint:tft-not-wired

Prüfe die fünf Signaldrähte: **SCK** an **D13**, **MOSI** an **D11**, **CS** an **D10**, **DC** an **D9** und **RESET** an **D8**.

## hint:tft-blank

Der Bildschirm zeigt noch keine Balken. Prüfe, ob **SCK** und **MOSI** nicht vertauscht sind, und drücke dann **Start**.

## deeper:rgb565

Ein Farbpunkt hat 16 Bit: 5 für Rot, 6 für Grün und 5 für Blau. Grün bekommt das zusätzliche Bit, weil unsere Augen Grüntöne am besten unterscheiden können. Das ergibt 65.536 Farben.
