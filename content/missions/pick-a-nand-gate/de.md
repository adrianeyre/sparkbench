## title

Wähle ein NAND-Gatter

## summary

Jeder NAND-Chip hält eine LED an, bis du beide Taster gedrückt hältst.

## complete

NAND bedeutet „nicht UND“. Es ist das Gegenteil von UND: Die LED leuchtet, außer wenn beide Taster gedrückt sind. Der 74HCT00, der 74LS00 und der CD4011 funktionieren alle gleich.

## step:add-chip

Zwei **Taster** und ihre 10-kΩ-Widerstände sind bereit. Füge einen **NAND-Gatter**-Chip über den Mittelspalt hinzu, neben den Tastern. Jeder NAND-Chip geht: ein 74HCT00, ein 74LS00 oder ein CD4011.

## step:add-led

Füge einen 330-Ω-**Widerstand** und eine grüne **LED** vom Ausgang des Chips zur −-Seite hinzu. Drücke **Start**. Ohne gedrückten Taster leuchtet die LED. Halte beide Taster, und sie geht aus.

## hint:needs-gate

Ziehe den Gatter-Chip aus der Schublade **Bauteile** in den Mittelspalt der Platine.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:needs-led

Ziehe eine LED aus der Schublade **Bauteile**.

## hint:led-off-when-it-should-be-on

Die LED ist aus. Prüfe, ob der Chip Strom hat, ob er dort sitzt, wo der Hinweis es zeigt, und ob die LED richtig herum steckt.

## deeper:universal

Aus einem NAND-Gatter lässt sich jedes andere Gatter bauen. Verbinde beide Eingänge eines Gatters, und du hast ein NICHT-Gatter. Setze ein NICHT hinter ein NAND, und du hast ein UND. Deshalb lieben Chiphersteller es.
