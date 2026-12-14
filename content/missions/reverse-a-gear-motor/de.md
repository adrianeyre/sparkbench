## title

Einen Getriebemotor umkehren

## summary

Ein H-Brücken-Chip wie der SN754410 oder L293D lässt einen Motor in beide Richtungen drehen. Zwei Schalter wählen vorwärts oder rückwärts.

## complete

Der Chip vertauscht die beiden Anschlüsse des Motors für dich. Ein Schalter schickt den Strom in der einen Richtung durch den Motor, der andere in der anderen. Ein H-Brücken-Chip wie der SN754410 oder der L293D ist der Grund, warum die meisten Spielzeugautos und Roboter rückwärts fahren können.

## step:add-driver

Füge einen **H-Brücken-Treiberchip** hinzu. Ein **SN754410** ist ein guter Anfang; ein **L293D** ist innen gleich. Setze ihn über die Mittellücke. Seine Pins 1, 8 und 16 kommen neben den roten Draht und sein Pin 4 neben den schwarzen Draht. Pins 2 und 7 gehen an die beiden Schalter.

## step:add-motor

Füge einen **Getriebemotor** zwischen den Pins 3 und 6 des Chips hinzu. Drücke **Start**, wähle den linken Schalter aus und setze das Häkchen bei **Schalter an**: Der Motor dreht vorwärts.

## step:go-backwards

Schalte den linken Schalter aus. Wähle den rechten Schalter aus und setze das Häkchen bei **Schalter an**. Der Strom durch den Motor fließt in die andere Richtung, also dreht er rückwärts.

## tip:go-backwards

Schalte den linken Schalter aus, wähle dann den rechten Schalter aus und setze das Häkchen bei **Schalter an**.

## hint:needs-driver

Ziehe einen **SN754410** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:enable-not-high

Pin 1 (der Enable-Pin) muss mit dem roten Draht in einer Spalte liegen.

## hint:power-not-high

Pin 16 muss mit dem roten Draht in einer Spalte liegen.

## hint:ground-not-low

Pin 4 muss mit dem schwarzen Draht in einer Spalte liegen.

## hint:input-not-on-button

Pin 2 muss mit dem linken Schalter in einer Spalte liegen.

## hint:needs-motor

Ziehe einen **Getriebemotor** aus der Schublade **Bauteile**.

## hint:motor-not-on-out1

Der +-Anschluss des Motors muss mit Pin 3 des Chips in einer Spalte liegen.

## hint:motor-not-on-out2

Der −-Anschluss des Motors muss mit Pin 6 des Chips in einer Spalte liegen.

## hint:forward-current

Der Motor bekommt noch nicht den richtigen Strom.

## hint:motor-still

Der Motor dreht sich nicht. Wähle den linken Schalter aus und setze das Häkchen bei **Schalter an**.

## hint:backward-volts

Der Motor dreht noch nicht rückwärts.

## hint:wrong-way

Der Motor dreht noch vorwärts. Schalte den linken aus und den rechten an.

## deeper:the-h

Der Chip hat vier Schalter um den Motor herum, gezeichnet wie der Buchstabe H. Schließt du oben links und unten rechts, fließt der Strom in einer Richtung durch den Motor. Schließt du das andere Paar, fließt er in der anderen.

## deeper:two-chips

Der L293D und der SN754410 haben dieselben Pins. Der SN754410 verträgt etwas mehr Strom und verliert etwas weniger Spannung. Du kannst also den einen gegen den anderen tauschen.
