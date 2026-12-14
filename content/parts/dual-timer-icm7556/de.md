<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **ICM7556** steckt zwei stromsparende CMOS-555-Timer in einen Chip. Jeder Timer arbeitet für sich und erzeugt zeitgesteuerte Impulse oder ein gleichmäßiges Ein/Aus-Signal, bestimmt durch seinen eigenen Widerstand und Kondensator.

Es ist ein Chip mit 14 Pins und einer Kerbe am Ende von Pin 1. Die beiden Timer teilen sich die Pins für Versorgung und Masse, und jeder hat eigene Pins für Trigger, Threshold, Discharge, Reset, Control und Ausgang.

Wenn ein Timer den anderen ein- und ausschaltet, kannst du Zweiton-Sirenen und zeitgesteuerte Blinker mit einem einzigen Chip bauen.
