## title

Finde den Fehler auf dem Board

## summary

Jedes Board lässt eine LED von seinem eigenen 3,3-V- oder 5-V-Pin leuchten. Finde heraus, was falsch ist.

## question:uno-led-backwards

Ein Uno-ähnliches Board speist eine LED von seinem 5V-Pin. Die LED bleibt dunkel. Warum?

## hint:uno-led-backwards

Prüfe, wie herum die LED sitzt.

## explain:uno-led-backwards

Eine LED lässt Strom nur in eine Richtung durch. Ihr langes Bein (die Anode) muss zum 5V-Pin zeigen. Dreh sie um, dann leuchtet sie.

## question:pico-w-loose-resistor

Ein Pico-W-ähnliches Board speist eine LED von seinem 3V3-Pin. Die LED bleibt dunkel. Was ist falsch?

## hint:pico-w-loose-resistor

Sieh dir an, wohin die Beine des Widerstands führen.

## explain:pico-w-loose-resistor

Ein Bein des Widerstands steckt in einer Spalte für sich allein, also ist es mit nichts verbunden. Mit einer Lücke im Kreis fließt kein Strom. Steck das Bein in dieselbe Spalte wie den Draht vom 3V3-Pin.

## question:esp32-s3-tiny-resistor

Ein ESP32-S3-ähnliches Board speist eine grüne LED von seinem 3V3-Pin über einen winzigen Widerstand. Was geht schief?

## hint:esp32-s3-tiny-resistor

Wie viel Widerstand hat die LED, um ihren Strom zu begrenzen?

## explain:esp32-s3-tiny-resistor

Ein Widerstand von 1 Ω begrenzt den Strom kaum. Die LED zieht weit mehr, als sie aushält, und brennt durch. Ein paar hundert Ohm halten sie sicher.

## question:nodemcu-led-short

Ein NodeMCU-ähnliches Board speist eine LED von seinem 3V3-Pin. Die LED bleibt dunkel. Was ist falsch?

## hint:nodemcu-led-short

Sieh dir die Beine der LED an.

## explain:nodemcu-led-short

Das kurze Bein der LED steckt in einer Spalte für sich allein, also ist es mit nichts verbunden und der Kreis ist unterbrochen. Steck es in dieselbe Spalte wie den GND-Draht des Boards.
