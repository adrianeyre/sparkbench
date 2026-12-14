## title

Ein Schmitt-NAND auswählen

## summary

Ein Schmitt-NAND-Blinker, der nur läuft, solange sein Schalter an ist.

## complete

Der Schalter ist der Enable-Eingang des Gatters. Ist er an, wirkt das NAND wie ein Inverter und der Blinker läuft. Ist er aus, bleibt der Ausgang high und die LED bleibt dunkel. Der 74HC132 und der CD4093 funktionieren beide so.

## step:add-chip

Ein **Kippschalter** und sein 10-kΩ-Widerstand sind bereit. Füge einen **Schmitt-NAND-Gatter**-Chip über die Mittellücke neben dem Schalter hinzu. Beide gehen: ein 74HC132 oder ein CD4093.

## step:add-timing

Füge einen 47-kΩ-**Widerstand** vom Ausgang des Gatters zu seinem zweiten Eingang hinzu. Füge einen 10-µF-**Kondensator** von diesem Eingang zur −-Seite hinzu, mit dem +-Anschluss am Eingang. Füge eine blaue **LED** und einen 330-Ω-**Widerstand** von der +-Seite zum Ausgang hinzu. Wähle den Schalter aus und setze das Häkchen bei **Schalter an**. Drücke **Start**.

## hint:needs-gate

Ziehe den Schmitt-NAND-Chip aus der Schublade **Bauteile** in die Mittellücke.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:needs-resistor

Ziehe die Widerstände aus der Schublade **Bauteile**.

## hint:needs-capacitor

Ziehe einen Kondensator aus der Schublade **Bauteile**.

## hint:needs-led

Ziehe eine LED aus der Schublade **Bauteile**.

## hint:keep-running

Lass es ein paar Sekunden laufen, damit du es blinken siehst.

## hint:never-on

Die LED ist nicht angegangen. Ist bei **Schalter an** das Häkchen gesetzt, und zeigt die LED in die richtige Richtung?

## hint:never-off

Die LED bleibt an. Prüfe, ob Widerstand und Kondensator auf 47 kΩ und 10 µF eingestellt sind.

## deeper:enable

Ein NAND-Gatter mit einem auf high gehaltenen Eingang wirkt wie ein NOT-Gatter. Ist dieser Eingang low, bleibt der Ausgang auf high hängen. Der zweite Eingang ist also ein **Enable**: Er lässt den Takt laufen oder hält ihn an.
