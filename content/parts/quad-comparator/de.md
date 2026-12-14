<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **LM339** enthält vier Komparatoren in einem Chip. Ein Komparator prüft, welcher seiner zwei Eingänge die höhere Spannung hat, und schaltet seinen Ausgang entsprechend.

Es ist ein Chip mit 14 Pins, eine Kerbe oder ein Punkt markiert Pin 1. Pin 3 geht an die positive Versorgung und Pin 12 an Masse. Seine Ausgänge sind Open-Collector: Sie können nach Masse ziehen, aber nicht nach oben drücken. Jeder Ausgang braucht einen Pull-up-Widerstand zur Versorgung, um ein High zu liefern.

Nutze ihn für Fensterdetektoren, die merken, wenn eine Spannung zu hoch oder zu niedrig ist, und für LED-Pegelanzeigen.
