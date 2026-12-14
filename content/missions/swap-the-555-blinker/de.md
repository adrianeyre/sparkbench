## title

Tausche den 555-Blinker

## summary

Vier verschiedene 555-Chips erledigen dieselbe Aufgabe. Lass mit einem davon eine LED blinken.

## complete

Deine LED blinkt. Der Timer lädt den Kondensator über beide Widerstände auf, entlädt ihn dann über einen, und der Ausgang schaltet jedes Mal um. Ein 555, ein ICM7555, ein TLC555 oder ein LMC555 erledigen alle diese Aufgabe. Die CMOS-Typen brauchen viel weniger Strom.

## step:add-timer

Zwei Widerstände und ein Kondensator sind für den Timer bereit. Setze einen **555-Timer** ein. Ein einfacher **555** ist ein guter Anfang. Ein **ICM7555**, **TLC555** oder **LMC555** geht auch. Pin 1 kommt an den schwarzen Draht. Pins 4 und 8 kommen an den roten Draht. Pins 2 und 6 kommen an das +-Beinchen des Kondensators.

## step:add-led

Setze eine **LED** vom 470-Ω-Widerstand am Ausgang des Timers (Pin 3) zum schwarzen Draht. Ihr langes Beinchen zeigt zum Widerstand. Drücke **Start** und sieh ihr ein paar Sekunden beim Blinken zu.

## hint:needs-timer

Ziehe einen 555-Timer aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:no-power

Pin 8 muss mit dem roten Draht eine Spalte teilen.

## hint:no-ground

Pin 1 muss mit dem schwarzen Draht eine Spalte teilen.

## hint:threshold-not-on-capacitor

Pin 6 (Threshold) muss mit dem +-Beinchen des Kondensators eine Spalte teilen.

## hint:trigger-not-on-threshold

Pin 2 (Trigger) muss mit einem Draht mit Pin 6 (Threshold) verbunden sein.

## hint:needs-led

Ziehe eine LED aus der Schublade **Bauteile**.

## hint:led-not-on-output

Die LED muss mit dem 470-Ω-Widerstand eine Kette bilden, vom Ausgang des Timers (Pin 3) zum schwarzen Draht. Ihr langes Beinchen kommt an den Widerstand.

## hint:keep-running

Lass es ein paar Sekunden laufen, damit du es blinken siehst.

## hint:never-on

Die LED ist nie angegangen. Prüfe, ob ihr langes Beinchen am Widerstand sitzt.

## hint:never-off

Die LED bleibt an. Prüfe den Kondensator und ob die Pins 2 und 6 verbunden sind.

## deeper:cmos-timers

Der einfache 555 ist ein Bipolar-Chip. Der ICM7555, TLC555 und LMC555 sind CMOS. Sie legen dieselben Zeiten fest, mit derselben Rechnung:

$$ f = 1.44 / ((R_1 + 2 R_2) × C) $$

Hier sind das 1,44 ÷ (21 000 × 0,00001), etwa 6,9 Blinker pro Sekunde. Die CMOS-Chips ziehen winzige Ströme, also können sie für langsame Zeiten riesige Widerstände und kleine Kondensatoren nutzen. Ihre Ausgänge schwingen außerdem bis ganz an die Versorgungsspannung.
