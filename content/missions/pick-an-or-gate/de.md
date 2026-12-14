## title

Ein ODER-Gatter auswählen

## summary

Jeder ODER-Chip lässt eine LED leuchten, wenn du einen der Taster gedrückt hältst.

## complete

Der ODER-Chip lässt die LED leuchten, wenn einer der Taster gedrückt ist. Eine Türklingel mit zwei Türen funktioniert so. Der 74HCT32, der 74LS32 und der CD4071 geben alle dieselben Antworten.

## step:add-chip

Zwei **Taster** und ihre 10-kΩ-Widerstände sind bereit. Füge einen **ODER-Gatter**-Chip über die mittlere Lücke bei den Tastern hinzu. Jeder ODER-Chip geht: ein 74HCT32, ein 74LS32 oder ein CD4071.

## step:add-led

Füge einen 330-Ω-**Widerstand** und eine grüne **LED** vom Ausgang des Chips zur −-Seite hinzu. Drücke **Start** und halte nur den ersten Taster gedrückt. Die LED leuchtet.

## hint:needs-gate

Ziehe den Gatter-Chip aus der Schublade **Bauteile** in die mittlere Lücke des Boards.

## hint:short-circuit

Die Plus- und die Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:needs-led

Ziehe eine LED aus der Schublade **Bauteile**.

## hint:led-off-when-it-should-be-on

Die LED ist aus. Prüfe, ob der Chip Strom hat, ob er dort sitzt, wo der Geister-Tipp es zeigt, und ob die LED richtig herum steckt.

## deeper:truth-table

ODER ist high, wenn irgendein Eingang high ist:

- A low, B low: low
- A high, B low: high
- A low, B high: high
- A high, B high: high
