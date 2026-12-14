## title

Auf einer Tastatur tippen

## summary

Eine 4×4-Tastatur sind sechzehn Tasten in einem Raster. Ein Board scannt die Zeilen und Spalten, um herauszufinden, welche Taste du gedrückt hast.

## complete

Das Board hat deine Taste gesehen und ihre Beschriftung ausgegeben. Eine 4×4-Tastatur hat 8 Drähte, nicht 16. Jede Taste verbindet einen Zeilendraht mit einem Spaltendraht. Das Board zieht die Spalten nacheinander auf low und sucht die Zeile, die mit ihr auf low geht.

## step:start-board

Ein **Mikrocontroller**-Board, eine **4×4-Tastatur** und eine grüne LED sind verdrahtet. Drücke **Start** und öffne den **Serieller Monitor**. Das Board sagt „Press a key.“

## step:press-key

Wähle die **Tastatur** aus und drücke die Taste **5**. Das Board gibt „Key: 5“ aus.

## tip:start-board

Drücke **Start** und öffne den **Serieller Monitor**.

## tip:press-key

Wähle die Tastatur aus und drücke die Taste 5.

## hint:needs-keypad

Die Tastatur fehlt. Ziehe eine **4×4-Tastatur** aus der Schublade **Bauteile** auf die Werkbank und verdrahte sie mit dem Board.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:program-silent

Drücke **Start** und warte einen Moment, bis das Board sein Programm startet.

## hint:key-not-seen

Das Board hat die Taste nicht gesehen. Drücke **Start**, wähle dann die Tastatur aus und drücke die Taste **5**. Prüfe die acht Drähte.

## deeper:scanning

Sechzehn Tasten an sechzehn Pins würden ein kleines Board aufbrauchen. Ein Raster braucht nur Zeilen plus Spalten: 4 + 4 = 8 Pins. Die Keypad-Bibliothek setzt eine Spalte nach der anderen auf low. Liest auch eine Zeile low, ist die Taste an der Kreuzung gedrückt. Eine 3×4-Tastatur wie bei einem Telefon nutzt denselben Trick mit 7 Drähten.
