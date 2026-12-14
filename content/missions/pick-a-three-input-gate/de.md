## title

Ein Gatter mit drei Eingängen auswählen

## summary

Ein UND mit drei Eingängen lässt eine LED nur leuchten, wenn alle drei Taster gedrückt sind.

## complete

Das UND mit 3 Eingängen braucht alle drei Taster. Halte nur zwei gedrückt, und die LED bleibt dunkel. Der 74HC10 (NAND) und der 74HC27 (NOR) haben auch drei Eingänge, antworten aber anders.

## step:add-chip

Drei **Taster** und ihre 10-kΩ-Widerstände sind bereit. Füge einen Gatter-Chip mit drei Eingängen über die mittlere Lücke hinzu. Diese Mission nutzt das UND, den 74HC11. Der 74HC10 und der 74HC27 gehören in dieselbe Gruppe.

## step:add-led

Füge einen 330-Ω-**Widerstand** und eine grüne **LED** vom Ausgang des Chips zur −-Seite hinzu. Drücke **Start** und halte alle drei Taster gedrückt. Die LED leuchtet.

## hint:needs-gate

Ziehe den Gatter-Chip mit 3 Eingängen aus der Schublade **Bauteile** in die mittlere Lücke.

## hint:short-circuit

Die Plus- und die Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:needs-led

Ziehe eine LED aus der Schublade **Bauteile**.

## hint:led-off-when-it-should-be-on

Die LED ist aus. Halte alle drei Taster gedrückt und prüfe, ob der Chip das UND ist (74HC11).

## deeper:wider

Ein Gatter mit mehr Eingängen stellt einfach mehr Fragen. Das NAND mit 3 Eingängen ist nur low, wenn alle drei high sind. Das NOR mit 3 Eingängen ist nur high, wenn alle drei low sind.
