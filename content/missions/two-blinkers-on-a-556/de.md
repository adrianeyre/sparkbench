## title

Zwei Blinker auf einem 556

## summary

Ein 556 enthält zwei 555-Timer. Zwei Chips können diese Aufgabe übernehmen, und jede Hälfte lässt ihre eigene LED blinken.

## complete

Beide Hälften blinken. Sie teilen sich die Versorgung, aber jede hat ihre eigenen Widerstände und ihren eigenen Kondensator, also hält jede ihre eigene Zeit. Ein 556 oder ein ICM7556 könnte diese Aufgabe übernehmen.

## step:add-chip

Zwei Sätze Widerstände sind bereit, einer für jeden Timer. Füge einen **Doppel-Timer** hinzu. Ein **556** ist ein guter Anfang. Ein **ICM7556** geht auch. Pin 14 geht an den roten Draht und Pin 7 an den schwarzen Draht. Die Pins 4 und 10 gehen ebenfalls an den roten Draht. Timer eins nutzt die Pins 1, 2, 5 und 6. Timer zwei nutzt die Pins 8, 9, 12 und 13.

## step:add-capacitors

Füge zwei **Kondensatoren** hinzu, einen am Ende jedes langen Widerstands, zum schwarzen Draht. Jedes +-Beinchen liegt an seinem Widerstand. Wähle jeden aus und stelle seine **Kapazität** auf 22 µF. Füge auch die zwei **LEDs** hinzu, von jedem 470-Ω-Widerstand zum schwarzen Draht. Drücke **Start** und sieh beide blinken.

## hint:needs-chip

Ziehe einen Doppel-Timer aus der Schublade **Bauteile**. Ein 556 ist eine gute Wahl.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:no-power

Pin 14 muss sich eine Spalte mit dem roten Draht teilen.

## hint:no-ground

Pin 7 muss sich eine Spalte mit dem schwarzen Draht teilen.

## hint:first-timer-wrong

Pin 1, der Entlade-Pin des ersten Timers, muss sich eine Spalte mit dem 1-kΩ-Widerstand teilen.

## hint:needs-two-capacitors

Füge zwei Kondensatoren hinzu, einen für jeden Timer.

## hint:needs-two-leds

Füge zwei LEDs hinzu, eine für jeden Timer.

## hint:first-cap-plus

Das +-Beinchen eines Kondensators muss am Ende des 22-kΩ-Widerstands liegen, am Schwellen-Pin des ersten Timers (Pin 2).

## hint:second-cap-plus

Das +-Beinchen eines Kondensators muss am Ende des 47-kΩ-Widerstands liegen, am Schwellen-Pin des zweiten Timers (Pin 12).

## hint:keep-running

Lass es ein paar Sekunden laufen, damit du die LEDs blinken siehst.

## hint:never-on

Die LED ist nicht angegangen. Prüfe, ob ihr langes Beinchen am Widerstand liegt.

## hint:never-off

Die LED bleibt an. Prüfe, ob die Kondensatoren auf 22 µF gestellt sind.

## deeper:two-halves

Ein 556 sind zwei 555-Timer in einem Chip mit gemeinsamer Versorgung. Der erste hat einen 22-kΩ-Widerstand, also blinkt er etwa doppelt so schnell wie der zweite mit seinem 47-kΩ-Widerstand. Der ICM7556 ist die stromsparende CMOS-Version, mit denselben Beinchen.
