<!-- Mission 114. Words only: the circuit and checks are in drive-a-square.json. -->

## title

Ein Quadrat fahren

## summary

Fahr vorwärts, dreh dich um eine Vierteldrehung, und das viermal: Der Roboter zeichnet ein Quadrat.

## complete

Dein Roboter ist ein Quadrat gefahren und fast dort angekommen, wo er gestartet ist. Jede Seite war eine gerade Fahrt. Jede Ecke war eine Vierteldrehung auf der Stelle. Das Programm legt fest, wie lange jede davon dauert.

## step:join-right-motor

Dem rechten Motor kann man noch nicht sagen, in welche Richtung er sich drehen soll. Füge zwei Drähte hinzu: einen von Pin 8 des Boards zu Pin 10 des Treibers und einen von Pin 2 zu Pin 15 des Treibers.

## step:square

Öffne die **Arena** und drücke **Start**. Der Roboter fährt vorwärts und dreht sich dann auf der Stelle nach links, und das viermal. Er sollte über die Zielzone in der hinteren Ecke fahren und sich ganz herumdrehen.

## tip:square

Wähle **Arena** über der Werkbank und drücke dann **Start**. Startest du auf der Werkbank, bleibt der Roboter aufgebockt und kann nicht fahren. Wenn das passiert, drücke **Zurücksetzen** und starte noch einmal in der Arena.

## hint:right-input-a-missing

Verbinde Pin 8 des Boards mit Pin 10 des Treibers, wo der Hinweis es zeigt.

## hint:right-input-b-missing

Verbinde Pin 2 des Boards mit Pin 15 des Treibers, wo der Hinweis es zeigt.

## hint:missed-corner

Der Roboter hat die hintere Ecke nicht erreicht. Prüfe, ob sich auf den geraden Stücken beide Räder vorwärts drehen.

## hint:not-turned-round

Der Roboter hat sich nicht ganz herumgedreht. Prüfe, ob sich an jeder Ecke das rechte Rad vorwärts dreht, während sich das linke rückwärts dreht.

## deeper:dead-reckoning

Der Roboter weiß nicht, wo er ist. Er fährt einfach eine Zeit lang und dreht sich eine Zeit lang. Das nennt man **Koppelnavigation**. Kleine Fehler addieren sich an jeder Ecke, also driftet er nach vielen Quadraten weg. Echte Roboter prüfen ihren Weg mit Sensoren, zum Beispiel mit Radzählern oder einem Kompass.
