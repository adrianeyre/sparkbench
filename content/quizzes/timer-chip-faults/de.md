## title

Fehler bei Timer-Chips

## summary

Jeder Timer-Chip sollte eine LED blinken lassen. Finde den Fehler in jeder Schaltung.

## question:icm7555-reset

Die LED blinkt nie. Welcher Draht geht an die falsche Schiene?

## hint:icm7555-reset

Pin 4 (Reset) muss auf high gehalten werden, damit der Timer läuft.

## explain:icm7555-reset

Der Draht von Pin 4 geht an die −-Schiene. Ein Reset auf low stoppt den ICM7555, und sein Ausgang bleibt low.

## question:tlc555-no-power

Die LED blinkt nie. Welcher Draht sitzt an der falschen Stelle?

## hint:tlc555-no-power

Pin 8 ist die Versorgung des Chips. Folge seinem Draht.

## explain:tlc555-no-power

Der Draht zu Pin 8 sitzt eine Spalte daneben, also hat der TLC555 keinen Strom.

## question:lmc555-led-backwards

Der LMC555 läuft, aber die LED leuchtet nie. Was ist falsch?

## hint:lmc555-led-backwards

Prüfe, in welche Richtung die LED zeigt.

## explain:lmc555-led-backwards

Die LED sitzt falsch herum, also blockiert sie den Strom vom Ausgang.

## question:icm7556-second-reset

Die grüne LED blinkt, aber die rote nie. Welcher Draht geht an die falsche Schiene?

## hint:icm7556-second-reset

Jeder Timer hat seinen eigenen Reset-Pin: 4 und 10.

## explain:icm7556-second-reset

Pin 10 ist mit − verdrahtet, also wird der zweite Timer des ICM7556 im Reset gehalten. Der erste Timer läuft weiter.

## question:icm7556-no-power

Keine der beiden LEDs blinkt. Welcher Draht sitzt an der falschen Stelle?

## hint:icm7556-no-power

Pin 14 ist die Versorgung des Chips.

## explain:icm7556-no-power

Der Draht zu Pin 14 sitzt eine Spalte daneben, also hat keiner der beiden Timer Strom.
