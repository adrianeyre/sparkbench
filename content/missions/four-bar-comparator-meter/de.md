## title

Vier-Balken-Komparator-Messgerät

## summary

Ein Vierfach-Komparator lässt mehr LEDs leuchten, wenn ein Knopf höher gedreht wird. Zwei Chips können diese Aufgabe übernehmen.

## complete

Dein Messgerät funktioniert. Jeder Komparator stellt eine Frage: Liegt der Knopf über meiner Stufe? Wenn ja, zieht sein Ausgang nach unten und seine LED leuchtet. Ein LM339 oder ein LM2901 würde diese Aufgabe erledigen.

## step:add-comparator

Ein Knopf und eine Leiter aus fünf 10-kΩ-Widerständen sind bereit. Füge einen **Vierfach-Komparator** hinzu. Ein **LM339** ist ein guter Anfang. Ein **LM2901** geht auch. Pin 3 kommt an den roten Draht und Pin 12 an den schwarzen Draht. Seine vier −-Eingänge (Pins 4, 6, 8 und 10) kommen alle neben das mittlere Bein des Knopfs. Seine vier +-Eingänge kommen an die vier Stufen der Leiter.

## step:add-leds

Füge vier **LEDs** hinzu, jeweils eine von einem 1-kΩ-Widerstand zum Ausgang des zugehörigen Komparators. Das lange Bein zeigt jeweils zu seinem Widerstand. Drücke **Start**. Der Knopf steht auf 4,5 V, also leuchten die ersten zwei LEDs. Wähle den Knopf aus und schiebe die **Knopfstellung** höher, damit mehr leuchten.

## hint:needs-comparator

Ziehe einen Vierfach-Komparator aus der Schublade **Bauteile**. Ein LM339 ist eine gute Wahl.

## hint:short-circuit

Die Seiten + und − sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:no-power

Pin 3 muss sich eine Spalte mit dem roten Draht teilen. Pin 12 muss sich eine Spalte mit dem schwarzen Draht teilen.

## hint:input-not-on-knob

Pin 4, der −-Eingang des ersten Komparators, muss sich eine Spalte mit dem mittleren Bein des Knopfs teilen.

## hint:step-wrong

Pin 5 sollte an der ersten Stufe der Leiter sitzen, bei etwa 1,8 V. Prüfe, ob der Chip in den richtigen Spalten sitzt.

## hint:needs-four-leds

Füge vier LEDs hinzu, eine für jeden Komparator-Ausgang.

## hint:first-not-low

Der erste Ausgang sollte nach unten ziehen. Prüfe, ob das kurze Bein der LED am Ausgang sitzt und der Knopf auf 4,5 V steht.

## hint:second-not-low

Der zweite Ausgang sollte nach unten ziehen. Prüfe, ob das kurze Bein der LED am Ausgang sitzt und der Knopf auf 4,5 V steht.

## hint:third-not-off

Der dritte Ausgang sollte aus sein, denn seine Stufe liegt bei 5,4 V, über dem Knopf. Prüfe, ob die **Knopfstellung** in der Mitte steht.

## deeper:pull-low

Ein Komparator-Ausgang kann nur nach unten ziehen. Seine LED hängt vom roten Draht am Ausgang, also leuchtet sie, wenn der Ausgang nach unten zieht. Das passiert, wenn der Knopf (−) über der Stufe (+) liegt. Die Leiter liefert Stufen bei 1,8, 3,6, 5,4 und 7,2 V. Bei 4,5 V sind zwei Stufen überschritten.
