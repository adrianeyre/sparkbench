## title

Treiber und Motoren mit Fehlern

## summary

Jede Schaltung sollte funktionieren, aber eine Sache stimmt nicht. Finde sie.

## question:kicker-flyback

Ein Transistor sollte diesen 5-V-Hubmagneten auslösen, wenn er einschaltet, aber die Schaltung schließt kurz. Was ist falsch?

## hint:kicker-flyback

Sieh dir die Diode über dem Hubmagneten an. In welche Richtung sollte ihr Streifen zeigen?

## explain:kicker-flyback

Die Diode ist falsch herum. Ihr Streifen muss zu + zeigen, damit sie nur leitet, wenn die Spule zurückschlägt. Umgedreht verbindet sie + mit dem Transistor und schließt die Versorgung kurz.

## question:sn754410-enable

Dieser SN754410 sollte den Motor drehen, aber der Motor steht still. Der Schalter ist an. Was ist falsch?

## hint:sn754410-enable

Eine Brücke braucht ihren Enable-Pin auf high, bevor sie den Motor antreibt.

## explain:sn754410-enable

Pin 1, der Enable-Pin, ist nicht mit + verbunden. Ist Enable low, bleiben die Ausgänge des Chips aus, egal was die Eingänge sagen.

## question:tb6612-standby

Dieser TB6612FNG sollte den Motor drehen, aber der Motor steht still. Was ist falsch?

## hint:tb6612-standby

Der TB6612FNG hat einen Pin, der den ganzen Chip ein- oder ausschaltet.

## explain:tb6612-standby

STBY, der Standby-Pin, ist nicht mit + verbunden. Der Chip bleibt im Schlaf, bis STBY auf high geht, also bekommt der Motor nichts.

## question:l298n-ground

Dieses L298N-Modul sollte den Motor drehen, aber nichts passiert. Was ist falsch?

## hint:l298n-ground

Ein Treibermodul braucht einen Rückweg zur −-Seite der Versorgung.

## explain:l298n-ground

Der GND-Pin des Moduls ist nicht mit der −-Schiene verbunden. Ohne Masse kann kein Strom durch das Modul fließen, also dreht sich der Motor nicht.

## question:uln2803-ground

Ein ULN2803 sollte die LED leuchten lassen und den Hubmagneten anziehen, aber beide bleiben aus. Was ist falsch?

## hint:uln2803-ground

Der Chip zieht seine Ausgänge nach unten. Wohin fließt dieser Strom?

## explain:uln2803-ground

Pin 9, die Masse des Chips, ist nicht mit − verbunden. Jeder Ausgangsschalter endet an diesem Pin, also kann nichts Strom aufnehmen.

## question:uln2003-led-backwards

Ein ULN2003-Array sollte diese rote LED leuchten lassen, aber die LED bleibt dunkel. Was ist falsch?

## hint:uln2003-led-backwards

Sieh dir die Beine der LED an. In welche Richtung fließt Strom durch sie?

## explain:uln2003-led-backwards

Die LED ist falsch herum. Ihr langes Bein (die Anode) muss zur +-Seite zeigen und ihr kurzes Bein zum Ausgang des Chips.
