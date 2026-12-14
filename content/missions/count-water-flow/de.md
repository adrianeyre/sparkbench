## title

Wasserdurchfluss zählen

## summary

Das kleine Rad eines Durchflusssensors macht bei jeder Umdrehung einen Impuls. Ein Board zählt die Impulse, um den Durchfluss zu bestimmen.

## complete

Dein Durchflussmesser funktioniert. Wasser dreht ein Rad im YF-S201, und ein Sensor darin macht bei jeder Umdrehung einen Impuls. Das Board zählt die Impulse mit einem Interrupt an Pin 2. Es sind 7,5 Impulse pro Sekunde für jeden Liter pro Minute, also teilt das Board und gibt den Durchfluss aus.

## step:add-led

Der **Durchflusssensor (YF-S201)** ist schon auf der Werkbank und mit dem Board verbunden: OUT an **D2**. Füge eine rote **LED** und einen 220-Ω-Widerstand hinzu, die fließendes Wasser anzeigen. Der Widerstand geht vom Pin **D13** des Boards zum langen Bein der LED. Das kurze Bein geht an den schwarzen Draht.

## step:turn-on-the-tap

Drücke **Start** und öffne den **Serieller Monitor**. Wähle den Sensor aus und erhöhe den **Wasserdurchfluss** auf 6 L/min. Das Board gibt den Durchfluss aus, und die LED leuchtet, solange Wasser fließt.

## tip:turn-on-the-tap

Drücke **Start**, wähle dann den Sensor aus und erhöhe den **Wasserdurchfluss**.

## hint:needs-led

Ziehe eine **LED** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:out-not-on-d2

Der OUT-Draht des Sensors muss den Pin **D2** des Boards erreichen. Er ist schon verbunden: Verschiebe ihn nicht.

## hint:led-not-on-d13

Widerstand und LED müssen eine Kette vom Pin **D13** des Boards zum schwarzen Draht bilden. Das lange Bein der LED zeigt zum Widerstand.

## hint:no-flow

Das Board hat noch keine 6 L/min gezählt. Drücke **Start** und warte ein paar Sekunden.

## hint:led-lit

Der LED-Strom stimmt noch nicht.

## hint:tap-closed

Die LED ist dunkel. Wähle den Sensor aus und erhöhe den **Wasserdurchfluss**, während die Schaltung läuft.

## deeper:hall-wheel

Auf dem Rad im Sensor sitzt ein Magnet. Ein Hall-Chip spürt ihn bei jeder Umdrehung einmal vorbeikommen und macht einen Impuls. Impulse zu zählen ist ein Job für einen Interrupt: Das Board unterbricht kurz, was es gerade tut, und zählt eins dazu.
