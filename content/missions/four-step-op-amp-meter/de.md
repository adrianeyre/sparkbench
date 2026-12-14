## title

Vierstufiges Operationsverstärker-Messgerät

## summary

Ein Vierfach-Operationsverstärker vergleicht einen Knopf mit vier Stufen einer Widerstandsleiter und lässt mehr LEDs leuchten, wenn der Knopf höher geht.

## complete

Dein Messgerät funktioniert. Jeder Operationsverstärker stellt eine Frage: Ist der Knopf über meiner Stufe? Der Knopf steht bei 4,5 V, über den ersten beiden Stufen, also leuchten zwei LEDs. Drehe den Knopf hoch, und weitere kommen dazu. Ein LM324 oder ein TL074 könnte diese Aufgabe übernehmen.

## step:add-op-amp

Ein Knopf und eine Leiter aus fünf 10-kΩ-Widerständen sind bereit. Füge einen **Vierfach-Operationsverstärker** hinzu. Ein **LM324** ist ein guter Anfang. Ein **TL074** geht auch. Pin 4 geht an den roten Draht und Pin 11 an den schwarzen Draht. Seine vier +-Eingänge (Pins 3, 5, 10 und 12) gehen alle zum mittleren Beinchen des Knopfs. Seine vier −-Eingänge gehen an die vier Stufen der Leiter.

## step:add-leds

Füge vier **LEDs** hinzu, jeweils von einem 1-kΩ-Widerstand zum schwarzen Draht. Jedes lange Beinchen zeigt zu seinem Widerstand. Drücke **Start**. Der Knopf steht bei 4,5 V, also leuchten die ersten beiden LEDs. Wähle den Knopf aus und schiebe die **Knopfstellung** nach oben, damit mehr leuchten.

## hint:needs-op-amp

Ziehe einen Vierfach-Operationsverstärker aus der Schublade **Bauteile**. Ein LM324 ist eine gute Wahl.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:no-power

Pin 4 muss sich eine Spalte mit dem roten Draht teilen. Pin 11 muss sich eine Spalte mit dem schwarzen Draht teilen.

## hint:input-not-on-knob

Pin 3, der +-Eingang des ersten Operationsverstärkers, muss sich eine Spalte mit dem mittleren Beinchen des Knopfs teilen.

## hint:step-wrong

Pin 2 sollte an der ersten Stufe der Leiter sitzen, bei etwa 1,8 V. Prüfe, ob der Operationsverstärker in den richtigen Spalten sitzt.

## hint:needs-four-leds

Füge vier LEDs hinzu, eine für jeden Ausgang der Operationsverstärker.

## hint:first-step-low

Der erste Ausgang sollte High sein. Prüfe, ob der Knopf bei 4,5 V steht, über der ersten Stufe.

## hint:second-step-low

Der zweite Ausgang sollte High sein. Prüfe, ob der Knopf bei 4,5 V steht, über der zweiten Stufe.

## hint:third-step-high

Der dritte Ausgang sollte Low sein. Seine Stufe liegt bei 5,4 V, über dem Knopf. Prüfe, ob die **Knopfstellung** in der Mitte steht.

## deeper:four-in-one

Ein Vierfach-Operationsverstärker sind vier Operationsverstärker in einem Chip, die sich dieselben zwei Versorgungsbeinchen teilen. Hier hat keiner von ihnen Rückkopplung, also ist jeder ein Komparator. Ihre Ausgänge gehen auf High, wenn der Knopf über ihrer Stufe liegt. Die Leiter teilt 9 V in Stufen zu 1,8 V, also liegen die Stufen bei 1,8, 3,6, 5,4 und 7,2 V.
