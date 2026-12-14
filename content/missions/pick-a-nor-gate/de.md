## title

Ein NOR-Gatter auswählen

## summary

Jeder NOR-Chip hält eine LED an, bis du einen der Taster gedrückt hältst.

## complete

NOR bedeutet „nicht ODER“. Die LED leuchtet nur, wenn kein Taster gedrückt ist. Der 74HCT02 und der CD4001 tun beide das, auch wenn ihre Pins an verschiedenen Stellen sitzen.

## step:add-chip

Zwei **Taster** und ihre 10-kΩ-Widerstände sind bereit. Füge einen **NOR-Gatter**-Chip über die mittlere Lücke bei den Tastern hinzu. Jeder NOR-Chip geht: ein 74HCT02 oder ein CD4001.

## step:add-led

Füge einen 330-Ω-**Widerstand** und eine grüne **LED** vom Ausgang des Chips zur −-Seite hinzu. Drücke **Start**. Ist kein Taster gedrückt, leuchtet die LED. Halte einen der Taster gedrückt, und sie geht aus.

## hint:needs-gate

Ziehe den Gatter-Chip aus der Schublade **Bauteile** in die mittlere Lücke des Boards.

## hint:short-circuit

Die Plus- und die Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:needs-led

Ziehe eine LED aus der Schublade **Bauteile**.

## hint:led-off-when-it-should-be-on

Die LED ist aus. Prüfe, ob der Chip Strom hat, ob er dort sitzt, wo der Geister-Tipp es zeigt, und ob die LED richtig herum steckt.

## deeper:pins

Der 74HCT02 hat seinen Ausgang zuerst, an Pin 1. Der CD4001 hat seine Eingänge zuerst, an Pin 1 und 2. Lies immer das Datenblatt für den Chip in deiner Hand. Verlass dich nicht darauf, dass alle Gatter dieselbe Anordnung haben.
