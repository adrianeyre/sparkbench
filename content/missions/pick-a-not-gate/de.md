## title

Ein NICHT-Gatter auswählen

## summary

Jeder NICHT-Chip lässt eine LED leuchten, bis du den Taster hältst.

## complete

Ein NICHT-Gatter kehrt seinen Eingang um. Ist der Taster oben, ist der Eingang Low, also ist der Ausgang High und die LED leuchtet. Der 74HCT04, der 74LS04 und der CD4069 machen das alle, jeweils sechsmal.

## step:add-chip

Ein **Taster** und sein 10-kΩ-Widerstand sind bereit. Setze einen **NICHT-Gatter**-Chip über die mittlere Lücke, neben den Taster. Jeder NICHT-Chip geht: ein 74HCT04, ein 74LS04 oder ein CD4069.

## step:add-led

Setze einen 330-Ω-**Widerstand** und eine rote **LED** vom Ausgang des Chips zur −-Seite. Drücke **Start**. Der Taster ist oben, also leuchtet die LED. Halte den Taster, und sie geht aus.

## hint:needs-gate

Ziehe den NICHT-Gatter-Chip aus der Schublade **Bauteile** in die mittlere Lücke der Platine.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:needs-led

Ziehe eine LED aus der Schublade **Bauteile**.

## hint:led-off-when-it-should-be-on

Die LED ist aus. Prüfe, ob der Chip Strom hat, ob er dort sitzt, wo der Geisterhinweis ihn zeigt, und ob die LED richtig herum steckt.

## deeper:six

Ein Hex-Inverter-Chip enthält sechs NICHT-Gatter. Wir nutzen hier nur das erste. Die anderen fünf bleiben ungenutzt, ihre Eingänge unverbunden.
