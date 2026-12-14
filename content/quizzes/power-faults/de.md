## title

Stromversorgungsfehler

## summary

Regler und Netzteile, die die falsche Spannung oder gar keine liefern. Finde den Fehler.

## question:no-input

Die LED des Reglers bleibt dunkel. Welcher Draht ist falsch?

## hint:no-input

Ist das IN-Bein des Reglers mit der +-Schiene verbunden?

## explain:no-input

Der Draht zum IN-Bein des Reglers führt ins Leere. Keine Spannung erreicht den Regler, also kommt nichts aus ihm heraus.

## question:no-output

Die LED bleibt dunkel, aber die Versorgung ist in Ordnung. Welches Bauteil ist falsch?

## hint:no-output

Ein Regler braucht alle drei Beine verdrahtet. Welches Bein steht allein?

## explain:no-output

Das OUT-Bein steht in einer eigenen Reihe, also verbindet nichts es mit der LED. Der Regler funktioniert, aber seine Spannung erreicht die Last nie.

## question:output-short

Die LED bleibt dunkel und der Regler wird heiß. Was ist falsch?

## hint:output-short

Verbindet etwas den Ausgang des Reglers direkt mit der −-Schiene?

## explain:output-short

Dieser Draht verbindet den Ausgang direkt mit der −-Schiene. Der Regler ist kurzgeschlossen und wird heiß, weil er versucht, Strom hindurchzudrücken.

## question:cap-backwards

Der große Kondensator am Eingang des Reglers bläht sich auf und fällt aus. Was ist falsch?

## hint:cap-backwards

Ein Elektrolytkondensator hat ein langes +-Bein. In welche Richtung zeigt es?

## explain:cap-backwards

Der Kondensator ist falsch herum eingebaut. Ein Elko verträgt in Sperrrichtung nur etwa 1 V, also wird er beschädigt.

## question:supply-too-low

Dieser 7805 sollte 5 V liefern, aber sein Ausgang ist niedriger und die LED ist schwach. Welches Bauteil ist falsch?

## hint:supply-too-low

Ein 7805 braucht am Eingang mindestens 7 V. Was bekommt er?

## explain:supply-too-low

Das Labornetzteil ist auf 3 V eingestellt. Ein 7805 braucht etwa 2 V mehr als sein Ausgang, also kann er daraus keine 5 V machen. Erhöhe die Versorgung auf 9 V oder mehr.

## question:led-too-much

Die LED an der Batterie blitzt auf und stirbt. Welches Bauteil ist falsch?

## hint:led-too-much

Prüfe den Wert des Widerstands.

## explain:led-too-much

Der Widerstand hat nur 1 Ω. Dann drückt ein 6-V-Batteriehalter viel zu viel Strom durch die LED, und sie brennt durch. Etwa 330 Ω ist richtig.
