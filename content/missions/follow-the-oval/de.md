<!-- Mission 117. Words only: the circuit and checks are in follow-the-oval.json. -->

## title

Folge dem Oval

## summary

Verbinde den linken und den rechten Sensor der Leiste mit dem Board, und der Roboter fährt einmal ganz um ein Oval aus schwarzem Klebeband.

## complete

Dein Roboter ist eine ganze Runde um das Oval gefahren, ohne die Linie zu verlieren. Auf den Geraden hat der mittlere Sensor das Klebeband gesehen. In den Kurven ist das Band unter einen seitlichen Sensor gerutscht, und der Roboter hat sich in diese Richtung gedreht.

## step:join-sides

Das Programm kann die Sensoren links und rechts von der Mitte noch nicht sehen. Füge zwei Drähte hinzu: einen von **D2** der Leiste zu Pin 3 des Boards und einen von **D4** zu Pin 11.

## step:lap

Öffne die **Arena** und drücke **Start**. Der Roboter sollte einmal ganz um das Oval fahren und wieder an seinem Startpunkt ankommen. Seine Sensoren sollten die ganze Zeit über der Linie sein.

## tip:lap

Wähle **Arena** über der Werkbank und drücke dann **Start**. Startest du auf der Werkbank, bleibt der Roboter aufgebockt und kann nicht fahren. Wenn das passiert, drücke **Zurücksetzen** und starte noch einmal in der Arena.

## hint:left-missing

Verbinde D2 der Leiste mit Pin 3 des Boards, dort wo der Hinweis es zeigt.

## hint:right-missing

Verbinde D4 der Leiste mit Pin 11 des Boards, dort wo der Hinweis es zeigt.

## hint:lost-the-line

Der Roboter ist in einer Kurve von der Linie abgekommen. Er kann sich nur drehen, wenn ein seitlicher Sensor dem Board sagt, wo die Linie ist. Prüfe beide Drähte.

## hint:no-lap

Der Roboter ist noch nicht wieder an seinem Start angekommen. Lass ihn in der Arena weiterfahren und prüfe, ob er den Kurven folgt.

## deeper:bang-bang

Dieses Programm hält immer nur ein Rad an oder lässt beide fahren. Es lenkt nie sanft. Das nennt man **Zweipunktregelung**, wie eine Heizung, die entweder an oder aus ist. Es funktioniert, aber der Roboter wackelt. Bessere Linienfolger nutzen die analogen Ausgänge und lenken stärker, je weiter die Linie von der Mitte weg ist.
