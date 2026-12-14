<!-- Mission 113. Words only: the circuit and checks are in spin-on-the-spot.json. -->

## title

Auf der Stelle drehen

## summary

Dreh ein Rad vorwärts und das andere rückwärts, dann dreht sich der Roboter auf der Stelle.

## complete

Dein Roboter hat sich auf der Stelle gedreht. Seine Räder drehten sich gleich schnell, aber in entgegengesetzte Richtungen, also blieb seine Mitte stehen. So dreht sich ein Roboter mit zwei angetriebenen Rädern, ohne wegzufahren.

## step:join-enables

Der Motortreiber arbeitet nur, wenn seine **Enable**-Pins HIGH sind. Das Board setzt seine Pins 5 und 6 auf HIGH. Füge zwei Drähte hinzu: einen von Pin 5 des Boards zu Pin 1 des Treibers und einen von Pin 6 zu Pin 9 des Treibers.

## step:spin

Öffne die **Arena** und drücke **Start**. Das linke Rad dreht sich rückwärts und das rechte vorwärts. Sieh zu, wie sich der Roboter mindestens einmal ganz herumdreht, ohne wegzufahren.

## tip:spin

Wähle **Arena** über der Werkbank und drücke dann **Start**. Startest du auf der Werkbank, bleibt der Roboter aufgebockt und kann nicht fahren. Wenn das passiert, drücke **Zurücksetzen** und starte noch einmal in der Arena.

## hint:left-enable-missing

Verbinde Pin 5 des Boards mit Pin 1 des Treibers, wo der Hinweis es zeigt.

## hint:right-enable-missing

Verbinde Pin 6 des Boards mit Pin 9 des Treibers, wo der Hinweis es zeigt.

## hint:not-spinning

Der Roboter hat sich noch nicht einmal ganz herumgedreht. Prüfe, ob du in der Arena gestartet hast und ob beide Enable-Drähte stecken.

## hint:wandered-off

Der Roboter ist weggefahren, statt sich auf der Stelle zu drehen. Beide Räder müssen sich gleich schnell in entgegengesetzte Richtungen drehen.

## deeper:turn-radius

Drehen sich beide Räder in dieselbe Richtung, aber verschieden schnell, fährt der Roboter eine Kurve. Je größer der Unterschied, desto enger die Kurve. Sind die Geschwindigkeiten gleich groß und entgegengesetzt, schrumpft die Kurve auf einen Punkt: die Mitte der Achse. Das ist eine Drehung auf der Stelle.
