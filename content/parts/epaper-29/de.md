<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **E-Paper-Display** sieht aus wie bedrucktes Papier. Winzige schwarze und weiße Körnchen bewegen sich, wenn sich das Display ändert, und bleiben dann liegen. Das Bild bleibt auch ohne Strom erhalten.

Dieses hat 2,9 Zoll mit 296 mal 128 Pixeln. Es spricht über SPI. Eine vollständige Aktualisierung dauert etwa 2 Sekunden, und das Display blinkt schwarz und weiß, während es löscht. Eine teilweise Aktualisierung geht schneller. Solange es arbeitet, ist der Pin BUSY high. Warte, bis BUSY auf low geht, bevor du mehr sendest.

Es wird für Schilder und Wettertafeln verwendet, die sich selten ändern.
