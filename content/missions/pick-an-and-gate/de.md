## title

Wähle ein UND-Gatter

## summary

Jeder UND-Chip lässt eine LED nur leuchten, wenn du beide Taster gedrückt hältst.

## complete

Der UND-Chip hat beide Taster geprüft. Hältst du nur einen, bleibt die LED dunkel. Der 74HCT08, der 74LS08 und der CD4081 erledigen alle dieselbe Aufgabe, also hätte jeder von ihnen funktioniert.

## step:add-chip

Zwei **Taster** und ihre 10-kΩ-Widerstände sind bereit. Füge einen **UND-Gatter**-Chip über den Mittelspalt hinzu, neben den Tastern. Jeder UND-Chip geht: ein 74HCT08, ein 74LS08 oder ein CD4081.

## step:add-led

Füge einen 330-Ω-**Widerstand** und eine grüne **LED** vom Ausgang des Chips zur −-Seite hinzu. Drücke **Start** und halte beide Taster mit **Gedrückt halten**. Die LED leuchtet.

## hint:needs-gate

Ziehe den Gatter-Chip aus der Schublade **Bauteile** in den Mittelspalt der Platine.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:needs-led

Ziehe eine LED aus der Schublade **Bauteile**.

## hint:led-off-when-it-should-be-on

Die LED ist aus. Prüfe, ob der Chip Strom hat, ob er dort sitzt, wo der Hinweis es zeigt, und ob die LED richtig herum steckt.

## deeper:many-chips

Dieselbe Aufgabe gibt es in mehreren Chips. Der **74HCT08** und der **74LS08** sind Chips der 74er-Serie aus zwei verschiedenen Familien. Der **CD4081** ist ein Chip der 4000er-Serie. Sie brauchen etwas unterschiedliche Versorgungsspannungen und liefern einen etwas anderen High-Pegel, aber in jedem stecken vier UND-Gatter.
