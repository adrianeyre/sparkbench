## title

Ein XOR-Gatter wählen

## summary

Jeder XOR-Chip lässt eine LED leuchten, wenn die beiden Taster verschieden sind.

## complete

XOR heißt „exklusives ODER“. Die LED leuchtet, wenn genau ein Taster gehalten wird. Werden beide gehalten oder keiner, bleibt sie dunkel. Der 74HCT86 und der CD4070 funktionieren beide so.

## step:add-chip

Zwei **Taster** und ihre 10-kΩ-Widerstände sind bereit. Füge einen **XOR-Gatter**-Chip über den Mittelspalt hinzu, bei den Tastern. Jeder XOR-Chip geht: ein 74HCT86 oder ein CD4070.

## step:add-led

Füge einen 330-Ω-**Widerstand** und eine grüne **LED** vom Ausgang des Chips zur −-Seite hinzu. Drücke **Start** und halte nur den ersten Taster. Die LED leuchtet.

## hint:needs-gate

Ziehe den Gatter-Chip aus der Schublade **Bauteile** in den Mittelspalt des Boards.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:needs-led

Ziehe eine LED aus der Schublade **Bauteile**.

## hint:led-off-when-it-should-be-on

Die LED ist aus. Prüfe, dass der Chip Strom hat, dass er dort sitzt, wo der Geister-Hinweis ihn zeigt, und dass die LED richtig herum steht.

## deeper:checking-bits

XOR zeigt dir, wann zwei Bits verschieden sind. Computer nutzen es zum Addieren von Bits und um zu prüfen, ob zwei Zahlen gleich sind: Wenn jeder XOR-Ausgang Low ist, sind die Zahlen gleich.
