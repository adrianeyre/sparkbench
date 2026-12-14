## title

Fehler bei Ton, Klingel und Theremin

## summary

Jedes Modul soll klingen, wenn sein Schalter an ist. Finde heraus, was es stumm hält.

## question:tone-switch-off

Das Tonmodul bleibt stumm. Welches Bauteil ist falsch eingestellt?

## hint:tone-switch-off

Wähle den Schalter aus.

## explain:tone-switch-off

Der Schalter ist aus, also bekommt das Tonmodul keinen Strom.

## question:bell-ground

Die elektrische Klingel bleibt stumm. Welcher Draht führt zur falschen Schiene?

## hint:bell-ground

GND muss zur −-Schiene führen.

## explain:bell-ground

Der GND-Draht führt zur +-Schiene, also liegen beide Versorgungsbeine auf + und nichts fließt.

## question:tone-gnd-unplugged

Das Tonmodul bleibt stumm. Welcher Draht steckt an der falschen Stelle?

## hint:tone-gnd-unplugged

Folge dem GND-Pin des Moduls bis zur −-Schiene.

## explain:tone-gnd-unplugged

Der GND-Draht steckt eine Spalte neben seinem Pin, also ist der Kreis unterbrochen.

## question:bell-short

Die Klingel bleibt stumm und die Batterie wird heiß. Welcher Draht ist das Problem?

## hint:bell-short

Suche einen Draht quer über den Versorgungs-Pins des Moduls.

## explain:bell-short

Dieser Draht verbindet VCC direkt mit GND. Er schließt die Batterie über den Schalter kurz, also bekommt die Klingel nichts.

## question:theremin-switch-loose

Das Theremin bleibt stumm. Welches Bauteil steckt an der falschen Stelle?

## hint:theremin-switch-loose

Prüfe beide Beine des Schalters.

## explain:theremin-switch-loose

Ein Bein des Schalters steckt in einer Reihe für sich allein. Selbst wenn er an ist, verbindet er nichts.
