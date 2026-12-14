## title

Dunkellicht mit einem Doppel-Operationsverstärker

## summary

Jeder Doppel-Operationsverstärker kann als Komparator arbeiten. Nimm einen, um eine LED leuchten zu lassen, wenn ein Lichtsensor Dunkelheit sieht.

## complete

Dein Dunkellicht funktioniert. Der Operationsverstärker hat keine Rückkopplung, also fragt er nur, welcher Eingang höher ist. Steigt die Seite des Lichtsensors über die Seite des Drehknopfs, springt der Ausgang auf high und die LED leuchtet. Ein LM358, TL072, NE5532, MCP6002 oder LM2904 würde diesen Job alle erledigen.

## step:add-op-amp

Dieses Board läuft mit 5 V. Füge einen **Doppel-Operationsverstärker** hinzu. Ein **LM358** ist ein guter Start. Ein **TL072**, **NE5532**, **MCP6002** oder **LM2904** geht auch. Zähle die Pins von der Kerbe aus: Pin 8 geht an den roten Draht und Pin 4 an den schwarzen. Pin 3 (+) kommt neben den Lichtsensor. Pin 2 (−) kommt neben das mittlere Bein des Drehknopfs. Drücke **Start**.

## step:add-led

Füge eine **LED** vom 330-Ω-Widerstand zum schwarzen Draht hinzu. Ihr langes Bein zeigt zum Widerstand. Drücke **Start**. Der Raum ist hell, also ist die LED aus. Wähle den Lichtsensor aus und schiebe die **Lichtstärke** auf 1 lux herunter.

## hint:needs-op-amp

Ziehe einen Doppel-Operationsverstärker aus der Schublade **Bauteile**. Ein LM358 ist eine gute Wahl.

## hint:short-circuit

Die Plus- und die Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:no-power

Pin 8 muss mit dem roten Draht in einer Spalte liegen. Pin 4 muss mit dem schwarzen Draht in einer Spalte liegen.

## hint:plus-not-on-sensor

Pin 3 (der +-Eingang des ersten Operationsverstärkers) muss mit dem Lichtsensor in einer Spalte liegen.

## hint:minus-not-on-knob

Pin 2 (der −-Eingang des ersten Operationsverstärkers) muss mit dem mittleren Bein des Drehknopfs in einer Spalte liegen.

## hint:led-not-on-output

Widerstand und LED müssen eine Kette von Pin 1, dem Ausgang, zum schwarzen Draht bilden. Das lange Bein der LED zeigt zum Widerstand.

## hint:led-current

Die LED macht noch nicht, was sie soll.

## hint:still-bright

Die LED ist dunkel. Mach es dunkel: Wähle den Lichtsensor aus und senke die **Lichtstärke**, während die Schaltung läuft.

## deeper:low-supply

Alle Doppel-Operationsverstärker hier haben dieselben acht Beine, also lassen sie sich frei tauschen. Prüfe aber die Versorgung. Der MCP6002 ist ein 5,5-V-Bauteil. Er würde von 9 V beschädigt. Deshalb läuft dieses Board mit 5 V, was alle akzeptieren. Der MCP6002 kann seinen Ausgang außerdem fast bis zu jeder Schiene schwingen lassen. Ein LM358 oder LM2904 hört etwa 1,5 V unter der Versorgung auf.
