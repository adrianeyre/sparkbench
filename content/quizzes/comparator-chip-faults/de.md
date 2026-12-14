## title

Fehler bei Komparator-Chips

## summary

Jeder Komparator sollte seinen Ausgang auf low ziehen und die LED leuchten lassen. Finde, was ihn daran hindert.

## question:lm2903-unpowered

Die LED bleibt dunkel. Welcher Draht sitzt an der falschen Stelle?

## hint:lm2903-unpowered

Ein Chip braucht Strom an seinem Versorgungs-Pin. Folge ihm bis zur +-Schiene.

## explain:lm2903-unpowered

Der Draht zum Versorgungs-Pin des LM2903 sitzt eine Spalte daneben. Ohne Strom kann er seinen Ausgang nicht auf low ziehen.

## question:lm2903-led-backwards

Der LM2903 zieht auf low, aber die LED bleibt dunkel. Was ist falsch?

## hint:lm2903-led-backwards

In welche Richtung sollte die LED zeigen, zwischen + und dem Ausgang?

## explain:lm2903-led-backwards

Die LED sitzt falsch herum, also blockiert sie den Strom in den Ausgang.

## question:lm2901-reference

Die LED bleibt dunkel. Welcher Widerstand hat den falschen Wert?

## hint:lm2901-reference

Der +-Eingang muss unter dem −-Eingang liegen. Welcher Widerstand legt den +-Eingang fest?

## explain:lm2901-reference

Der untere Widerstand am +-Eingang hat 47 kΩ, nicht 4,7 kΩ. Das hebt den +-Eingang über den −-Eingang, also bleibt der Ausgang des LM2901 aus.

## question:lm2901-unpowered

Die LED bleibt dunkel. Welcher Draht sitzt an der falschen Stelle?

## hint:lm2901-unpowered

Pin 3 des Chips ist seine Versorgung.

## explain:lm2901-unpowered

Der Draht zu Pin 3 sitzt eine Spalte daneben, also hat der LM2901 keinen Strom.
