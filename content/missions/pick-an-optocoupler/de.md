## title

Einen Optokoppler auswählen

## summary

Ein Optokoppler gibt ein Signal per Licht weiter, deshalb gibt es keinen Draht zwischen den beiden Seiten.

## complete

Der Taster ließ eine winzige LED im Chip leuchten. Ihr Licht schaltete einen Transistor auf der anderen Seite ein, der deine LED zum Leuchten brachte. Der TLP521, LTV817, 4N25 und 4N35 machen das alle. Der 4N25 und der 4N35 haben sechs Pins, also prüfe, wo die Ausgangspins sind.

## step:add-chip

Ein **Taster** und ein 1-kΩ-Widerstand sind auf der Eingangsseite bereit. Setze einen **Optokoppler**-Chip über die mittlere Lücke, neben sie. Jeder geht: ein TLP521, ein LTV817, ein 4N25 oder ein 4N35.

## step:add-led

Setze einen 1-kΩ-**Widerstand** und eine grüne **LED** von der +-Seite zum Ausgang des Chips. Drücke **Start** und halte den Taster mit **Gedrückt halten**. Die LED leuchtet.

## hint:needs-chip

Ziehe den Optokoppler-Chip aus der Schublade **Bauteile** in die mittlere Lücke.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:needs-led

Ziehe eine LED aus der Schublade **Bauteile**.

## hint:led-off-when-pressed

Die LED ist aus. Halte den Taster, und prüfe, ob das kurze Beinchen der LED mit dem Ausgangspin des Chips verbunden ist.

## deeper:isolation

Die beiden Seiten eines Optokopplers sind **isoliert**: Nur Licht überquert die Lücke. So kann eine laute oder hochspannungsführende Seite eine empfindliche nicht beschädigen. Der 4N35 lässt bei gleichem Eingangsstrom mehr Strom durch als der 4N25.
