## title

Einen NEMA 17 schrittweise drehen

## summary

Ein Step-Stick-Treiber macht aus zwei einfachen Signalen, STEP und DIR, die Spulenströme, die ein NEMA-17-Schrittmotor braucht.

## complete

Dein NEMA 17 dreht sich zwei Umdrehungen in die eine Richtung und zwei zurück, wird schneller und langsamer. Jeder Impuls an STEP ist ein Schritt. DIR sagt, in welche Richtung. A4988- und DRV8825-Treiber heißen Step-Sticks, und sie machen dieselbe Arbeit. Das Board muss den großen Spulenstrom nie selbst schalten.

## step:add-driver

Füge einen **Step-Stick-Treiber** hinzu. Ein **A4988** ist ein guter Anfang; ein **DRV8825** würde auch gehen. Seine Pins STEP und DIR gehen an die Pins 3 und 4 des Boards. Sein VMOT-Pin kommt an den roten Draht und sein GND-Pin an den schwarzen Draht. Verbinde beim A4988 RST und SLP und lege VDD an die 5 V des Boards.

## step:add-motor

Füge einen **Schrittmotor NEMA 17** hinzu. Seine vier Drähte gehen an die Spulen-Pins des Treibers: 1A und 1B für die erste Spule, 2A und 2B für die zweite. Drücke **Start**: Der Motor dreht sich zwei Umdrehungen und dann zwei zurück.

## hint:needs-driver

Ziehe einen **Step-Stick-Treiber**, zum Beispiel einen A4988, aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:step-not-on-pin

STEP des Treibers muss sich eine Spalte mit Pin 3 des Boards teilen.

## hint:dir-not-on-pin

DIR des Treibers muss sich eine Spalte mit Pin 4 des Boards teilen.

## hint:vmot-not-to-plus

VMOT des Treibers muss sich eine Spalte mit dem roten Draht teilen.

## hint:gnd-not-to-minus

GND des Treibers muss sich eine Spalte mit dem schwarzen Draht teilen.

## hint:needs-motor

Ziehe einen **Schrittmotor NEMA 17** aus der Schublade **Bauteile**.

## hint:motor-current

Der Motor bekommt noch nicht den richtigen Strom.

## hint:motor-still

Kein Strom erreicht die Spulen des Motors. Prüfe, dass seine Drähte an 1A, 1B, 2A und 2B ankommen und dass der Treiber Strom hat.

## hint:program-silent

Das Programm hat seine Bewegungen noch nicht beendet. Wenn der Motor stillsteht, hat der Treiber vielleicht keinen Strom an VDD, oder RST und SLP sind nicht verbunden.

## deeper:microsteps

Ein NEMA 17 braucht 200 volle Schritte für eine Umdrehung. Der Treiber kann jeden Schritt auch in halbe, viertel und noch kleinere teilen. Die MS-Pins wählen das aus. Kleinere Schritte machen den Motor ruhiger und leiser.

## deeper:current-limit

Ein Step-Stick hält den Spulenstrom an der **Strombegrenzung**, die du einstellst, damit die Spulen nicht verbrennen. Die 12 V Versorgung des Motors sind weit mehr, als seine Spulen brauchen. Der Treiber zerhackt sie in Impulse, die genau den richtigen Strom geben.
