## title

Fehler bei Operationsverstärker-Chips

## summary

Jeder Operationsverstärker sollte eine LED zum Leuchten bringen. Finde den einen Fehler in jeder Schaltung.

## question:tl072-unpowered

Die LED bleibt dunkel. Welcher Draht sitzt an der falschen Stelle?

## hint:tl072-unpowered

Pin 8 des Chips ist seine Versorgung. Folge seinem Draht.

## explain:tl072-unpowered

Der Draht zu Pin 8 sitzt eine Spalte daneben, also hat der TL072 keinen Strom und sein Ausgang bleibt bei 0 V.

## question:ne5532-led-backwards

Der Ausgang des NE5532 ist high, aber die LED bleibt dunkel. Was ist falsch?

## hint:ne5532-led-backwards

Prüfe, in welche Richtung die LED zeigt.

## explain:ne5532-led-backwards

Die LED sitzt falsch herum, also blockiert sie den Strom vom Ausgang.

## question:mcp6002-ground

Die LED bleibt dunkel. Welcher Draht geht an die falsche Schiene?

## hint:mcp6002-ground

Pin 4 des Chips muss an − gehen.

## explain:mcp6002-ground

Der Draht von Pin 4 geht an die +-Schiene. Beide Versorgungs-Pins liegen an +, also hat der MCP6002 keinen Strom.

## question:lm2904-reference

Der LM2904 bringt die LED nie zum Leuchten. Welches Bauteil hat die falsche Einstellung?

## hint:lm2904-reference

Der −-Eingang muss unter dem +-Eingang bleiben, der bei etwa 4,1 V liegt.

## explain:lm2904-reference

Der Regler ist ganz aufgedreht, also liegt der −-Eingang bei etwa 4,75 V. Das liegt über dem +-Eingang mit 4,1 V, also bleibt der Ausgang low.

## question:tl071-follower-loose

Die LED des TL071-Folgers bleibt dunkel. Welches Bauteil sitzt an der falschen Stelle?

## hint:tl071-follower-loose

Prüfe, ob beide Anschlüsse des LED-Widerstands jeweils mit etwas in einer Reihe liegen.

## explain:tl071-follower-loose

Ein Anschluss des LED-Widerstands sitzt in einer Reihe für sich, also kann der Ausgang die LED nicht erreichen.
