<!-- Mission 112. Words only: the circuit and checks are in drive-forward.json. -->

## title

Geradeaus fahren

## summary

Bau den Motortreiber in einen Roboter ein und sieh zu, wie er in der Arena zu einer Zielzone fährt.

## complete

Dein Roboter ist vorwärts auf die Zielzone gefahren. Beide Räder haben sich gleich schnell vorwärts gedreht, also fuhr er geradeaus. Unterwegs hat sein Kopf nach links und rechts geschaut.

## step:add-driver

Der Roboter braucht einen **Motortreiber** zwischen dem Board und seinen Motoren. Ein Pin des Boards kann einem Motor nicht genug Strom geben, aber der Treiber schon. Setz den Motortreiber-Chip quer über die Mitte der Steckplatine. Seine Drähte sind schon da.

## step:drive

Öffne die **Arena** und drücke **Start**. Der Roboter fährt zwei Sekunden lang vorwärts. Er sollte auf der grünen Zielzone anhalten und unterwegs nach links und rechts schauen.

## tip:drive

Wähle **Arena** über der Werkbank und drücke dann **Start**. Startest du auf der Werkbank, bleibt der Roboter aufgebockt und kann nicht fahren. Wenn das passiert, drücke **Zurücksetzen** und starte noch einmal in der Arena.

## hint:needs-driver

Nimm den Motortreiber-Chip aus der Bauteilleiste.

## hint:left-motor-not-on-driver

Der Draht des linken Motors muss Pin 3 des Treibers erreichen. Setz den Chip dorthin, wo der Hinweis es zeigt.

## hint:right-motor-not-on-driver

Der Draht des rechten Motors muss Pin 11 des Treibers erreichen. Setz den Chip dorthin, wo der Hinweis es zeigt.

## hint:driver-not-on-board

Pin 2 des Treibers muss mit Pin 4 des Boards verbunden sein. Setz den Chip dorthin, wo der Hinweis es zeigt.

## hint:missed-goal

Der Roboter hat die Zielzone nicht erreicht. Prüfe, ob du in der Arena gestartet hast und ob sich beide Räder vorwärts drehen.

## hint:head-still

Der Kopf hat sich nicht gedreht. Prüfe den Draht von Pin 9 des Boards zum Servo.

## deeper:h-bridge

Im Motortreiber stecken zwei **H-Brücken**, eine für jeden Motor. Eine H-Brücke hat vier Schalter rund um den Motor. Schließt ein Paar, fließt der Strom in eine Richtung, und der Motor dreht sich vorwärts. Schließt das andere Paar, fließt er andersherum, und der Motor dreht sich rückwärts. Das Board legt nur fest, welches Paar geschlossen ist. Den Strom liefert die Batterie.
