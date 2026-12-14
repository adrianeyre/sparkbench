## title

Regenalarm mit Komparator

## summary

Ein Komparator beobachtet einen Regensensor und lässt eine LED leuchten, wenn der Sensor nass wird. Zwei Chips können diese Aufgabe übernehmen.

## complete

Dein Regenalarm funktioniert. Der Komparator fragt nur, welcher Eingang höher ist. Wenn der nasse Sensor den −-Eingang über die 4,5-V-Referenz hebt, zieht der Ausgang nach unten, und die LED leuchtet. Ein LM393 oder ein LM2903 könnte diese Aufgabe übernehmen.

## step:add-comparator

Eine Referenz von 4,5 V und ein Regensensor sind bereit. Füge einen **Doppel-Komparator** hinzu. Ein **LM393** ist ein guter Anfang. Ein **LM2903** geht auch. Sein Versorgungs-Pin (**vcc**) geht an den roten Draht und sein **gnd**-Pin an den schwarzen Draht. Sein +-Eingang geht zur Referenz. Sein −-Eingang geht zum Regensensor.

## step:add-led

Füge eine **LED** vom 1-kΩ-Widerstand zum Ausgang des Komparators hinzu. Ihr langes Beinchen zeigt zum Widerstand. Drücke **Start**. Es ist trocken, also ist die LED aus. Wähle den Regensensor aus und schiebe die **Feuchtigkeit** auf 80 hoch.

## hint:needs-comparator

Ziehe einen Doppel-Komparator aus der Schublade **Bauteile**. Ein LM393 ist eine gute Wahl.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:no-power

Der **vcc**-Pin des Komparators muss sich eine Spalte mit dem roten Draht teilen. Sein **gnd**-Pin geht an den schwarzen Draht.

## hint:minus-not-on-sensor

Der −-Eingang des Komparators muss sich eine Spalte mit dem unteren Beinchen des Regensensors teilen, wo der 10-kΩ-Widerstand hingehört.

## hint:reference-wrong

Der +-Eingang sollte bei etwa 4,5 V liegen. Prüfe, ob er sich eine Spalte mit den zwei 10-kΩ-Widerständen teilt, die die Referenz bilden.

## hint:led-not-to-output

Der Widerstand und die LED müssen eine Kette vom roten Draht zum Ausgang des Komparators bilden, mit dem kurzen Beinchen der LED am Ausgang.

## hint:led-current

Die LED tut noch nicht, was sie soll.

## hint:still-dry

Die LED ist dunkel. Mach den Sensor nass: Wähle ihn aus und erhöhe die **Feuchtigkeit**, während die Schaltung läuft.

## deeper:open-collector

Diese Komparatoren haben einen Open-Collector-Ausgang. Er kann nur nach unten ziehen. Ist − höher als +, verbindet er den Ausgang mit 0 V, und die LED leuchtet. Sonst lässt er los, und die LED hat keinen Weg. Trocken hat der Sensor etwa 40 kΩ, und − liegt nahe 1,8 V. Bei 80 % Feuchtigkeit sinkt er auf etwa 4 kΩ, und − steigt auf etwa 6,4 V.
