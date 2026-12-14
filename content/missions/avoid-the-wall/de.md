<!-- Mission 115. Words only: the circuit and checks are in avoid-the-wall.json. -->

## title

Hindernisse umfahren

## summary

Verbinde den Ultraschallsensor des Roboters mit dem Board, damit sein Programm ihn vor einer Wand anhalten kann.

## complete

Dein Roboter hat vor der Wand angehalten, ohne sie zu berühren. Das Programm schickt etwa fünfzigmal pro Sekunde einen Ping an den Sensor. Sagt das Echo, dass etwas näher als 20 cm ist, hält er an und dreht ab.

## step:add-echo-resistor

Der **Echo**-Draht des Sensors muss Pin 11 des Boards über einen **Widerstand** erreichen. Der Widerstand schützt den Pin, falls etwas schiefgeht. Setz den Widerstand dorthin, wo der Hinweis es zeigt.

## step:stop-in-time

Öffne die **Arena** und drücke **Start**. Der Roboter fährt auf die Wand zu. Er sollte auf der Zielzone anhalten, etwa 20 cm vor der Wand, und sie nie berühren. Dann dreht er ab.

## tip:stop-in-time

Wähle **Arena** über der Werkbank und drücke dann **Start**. Startest du auf der Werkbank, bleibt der Roboter aufgebockt und kann nicht fahren. Wenn das passiert, drücke **Zurücksetzen** und starte noch einmal in der Arena.

## hint:needs-resistor

Nimm einen Widerstand aus der Bauteilleiste.

## hint:echo-not-joined

Der Widerstand muss den Echo-Draht des Sensors mit Pin 11 des Boards verbinden. Setz ihn dorthin, wo der Hinweis es zeigt.

## hint:missed-stop-zone

Der Roboter hat nicht auf der Zielzone angehalten. Prüfe, ob du in der Arena gestartet hast.

## hint:hit-the-wall

Der Roboter hat die Wand berührt. Ohne Echo kann das Programm nicht erkennen, wie weit die Wand weg ist. Prüfe, ob der Widerstand den Echo-Draht mit Pin 11 verbindet.

## deeper:speed-of-sound

Schall legt etwa 343 Meter pro Sekunde zurück, also 0.0343 cm pro Mikrosekunde. Der Ping läuft zur Wand und zurück, also ist der Abstand die Echozeit × 0.0343 ÷ 2. Das ist dasselbe wie die Echozeit ÷ 58, so wie das Programm es ausrechnet.
