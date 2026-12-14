## title

Schritt für Schritt durch Töne

## summary

Ein Stepsequencer spielt bei jedem Takt einer Uhr den nächsten von acht Tönen. Ein langsamer 555 macht die Takte.

## complete

Der Sequencer spielt bei jedem Takt einen neuen Ton. Jede steigende Flanke an CLK schaltet ihn einen Schritt weiter, und nach acht fängt er von vorn an. Der 555 bestimmt das Tempo: Ein langsamerer Takt spielt eine langsamere Melodie. Ändere das **Muster**, um eine Basslinie zu hören.

## step:add-sequencer

Ein 555-Takt ist bereit und tickt etwa viermal pro Sekunde. Füge einen **Stepsequencer** hinzu. Sein VCC-Beinchen geht an den roten Draht und sein GND-Beinchen an den schwarzen Draht. Sein CLK-Beinchen geht an den Ausgang des 555, Pin 3.

## step:run-it

Drücke **Start**. Jeder Takt spielt den nächsten Ton. Wähle dann den Sequencer aus und stelle das **Muster** auf Basslinie.

## tip:run-it

Drücke **Start**, wähle dann den Sequencer aus und stelle das **Muster** auf Basslinie.

## hint:needs-sequencer

Ziehe einen **Stepsequencer** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:sequencer-power

Das VCC-Beinchen des Sequencers muss sich eine Spalte mit dem roten Draht teilen.

## hint:sequencer-ground

Das GND-Beinchen des Sequencers muss sich eine Spalte mit dem schwarzen Draht teilen.

## hint:clock-not-on-output

Das CLK-Beinchen muss sich eine Spalte mit dem Ausgang des 555, Pin 3, teilen.

## hint:needs-bassline

Wähle den Sequencer aus und stelle das **Muster** auf Basslinie.

## hint:keep-running

Lass die Schaltung noch ein wenig länger laufen.

## hint:no-sound

Der Takt geht nie auf High. Prüfe, ob das CLK-Beinchen des Sequencers an Pin 3 sitzt.

## hint:stuck-on

Der Takt geht nie auf Low. Lass die Schaltung noch ein wenig länger laufen.

## deeper:tempo-from-the-clock

Der 555-Takt läuft mit etwa

$$ f ≈ 1.44 / ((10 kΩ + 2 × 68 kΩ) × 2.2 µF) ≈ 4.5 Hz $$

Der Sequencer spielt also etwa vier Töne pro Sekunde. Nimm einen kleineren Kondensator für eine schnellere Melodie.
