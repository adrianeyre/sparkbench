## title

Halbschritte mit einem DRV8825

## summary

Ein DRV8825 kann kleinere Schritte machen, wenn du seinen M0-Pin auf High legst. Verbinde ihn mit 5 V und zähle die Umdrehungen.

## complete

M0 auf High versetzt den DRV8825 in den Halbschrittmodus: 400 Schritte ergeben eine Umdrehung. Der Motor läuft ruhiger, und das Programm hat die Umdrehungen im Seriellen Monitor gezählt. Der DRV8825 erzeugt seine Logikversorgung selbst aus den 12 V des Motors, also braucht er keinen VDD-Draht.

## step:add-driver

Füge einen **DRV8825-Treiber** hinzu. Seine Pins STEP und DIR gehen an Pin 3 und 4 des Boards. Sein Pin VMOT geht an den roten Draht und sein Pin GND an den schwarzen Draht. Seine vier Spulen-Pins gehen an den NEMA 17.

## step:join-m0

Füge einen Draht vom **M0**-Pin des Treibers zum **5V**-Pin des Boards hinzu. Drücke **Start**: Der Serielle Monitor zählt die Umdrehungen, und der Motor macht Halbschritte.

## hint:needs-driver

Ziehe einen **DRV8825-Treiber** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:step-not-on-pin

STEP des Treibers muss mit Pin 3 des Boards in einer Spalte liegen.

## hint:dir-not-on-pin

DIR des Treibers muss mit Pin 4 des Boards in einer Spalte liegen.

## hint:vmot-not-to-plus

VMOT des Treibers muss mit dem roten Draht in einer Spalte liegen.

## hint:gnd-not-to-minus

GND des Treibers muss mit dem schwarzen Draht in einer Spalte liegen.

## hint:m0-not-high

M0 des Treibers muss mit einem Draht mit dem 5V-Pin des Boards verbunden sein.

## hint:motor-current

Der Motor bekommt noch nicht den richtigen Strom.

## hint:motor-still

Es kommt kein Strom am Motor an. Prüfe, ob die vier Spulen-Pins am NEMA 17 ankommen.

## hint:no-turns

Die Umdrehungszahl hat noch nicht 1 erreicht. Lass es etwas länger laufen.

## deeper:m-pins

Die drei Pins M0, M1 und M2 wählen die Schrittgröße. Alle auf Low sind ganze Schritte. M0 auf High sind Halbschritte. Mehr Pins auf High ergeben Viertel-, Achtel-, Sechzehntel- und Zweiunddreißigstelschritte. Jede Halbierung gibt doppelt so viele Schritte für eine Umdrehung.
