## title

Bildschirme, die dunkel bleiben

## summary

Jedes Modul ist in Reihe mit einer grünen Betriebs-LED geschaltet. Ein Fehler stoppt den Strom, und die LED bleibt dunkel. Finde den Fehler in jeder Schaltung.

## question:ring-16-no-ground

Die Betriebs-LED ist dunkel, und der 16-LED-Ring auch. Welches Teil hat sich gelöst?

## hint:ring-16-no-ground

Prüfe jeden der Stromversorgungs-Pins des Rings.

## explain:ring-16-no-ground

Der GND-Pin des Rings steckt in einer eigenen Reihe. Der Strom hat keinen Weg zurück zur Quelle, also leuchtet nichts.

## question:lcd2004-no-power

Die Betriebs-LED ist dunkel, und das 20×4-LCD zeigt nichts. Was ist falsch?

## hint:lcd2004-no-power

Ist der VCC-Pin des LCD mit irgendetwas verbunden?

## explain:lcd2004-no-power

Der VCC-Pin steckt in einer eigenen Reihe. Ohne Strom bleiben das Modul und die Hintergrundbeleuchtung aus, und die LED weiß nicht, wohin mit ihrem Strom.

## question:nokia-no-return

Die LED der Hintergrundbeleuchtung des Nokia-Displays bleibt dunkel. Was ist falsch?

## hint:nokia-no-return

Verfolge den Strom vom Pin der Hintergrundbeleuchtung zurück zur Quelle.

## explain:nokia-no-return

Der GND-Pin steckt in einer eigenen Reihe. Der Strom der Hintergrundbeleuchtung hat keinen Weg zurück zur Quelle, also bleibt die LED dunkel.

## question:sh1106-no-return

Die Betriebs-LED ist dunkel, und das 1,3"-OLED auch. Welches Teil hat sich gelöst?

## hint:sh1106-no-return

Prüfe jeden der Stromversorgungs-Pins des OLED.

## explain:sh1106-no-return

Der GND-Pin steckt in einer eigenen Reihe. Der Strom hat keinen Weg zurück zur Quelle, also leuchtet nichts.

## question:tm1637-wrong-rail

Die Betriebs-LED ist dunkel, und die Stoppuhr-Anzeige auch. Welcher Draht ist falsch?

## hint:tm1637-wrong-rail

Prüfe, an welche Schiene jeder Stromdraht angeschlossen ist.

## explain:tm1637-wrong-rail

Der GND-Draht liegt an der +-Schiene statt an −. Beide Enden des LED-Wegs liegen dann auf derselben Spannung, also fließt kein Strom.

## question:strip-unplugged

Die Betriebs-LED ist dunkel, und der LED-Streifen leuchtet nie. Was ist falsch?

## hint:strip-unplugged

Hat der Streifen beide Stromdrähte?

## explain:strip-unplugged

Der GND-Draht des Streifens ist nicht richtig eingesteckt. Ohne Weg zurück zur Quelle fließt kein Strom.
