<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **CD4001** enthält vier NOR-Gatter. Der Ausgang eines NOR-Gatters wird nur dann high, wenn beide Eingänge low sind. Ist ein Eingang high, ist der Ausgang low.

Es ist ein Chip mit 14 Pins, Pin 14 an der positiven Versorgung und Pin 7 an Masse. Wie der Rest der CMOS-4000-Serie läuft er mit 3 V bis 15 V, eine 9-V-Batterie ist also in Ordnung. Verbinde unbenutzte Eingänge mit der Versorgung oder mit Masse.

Zwei verdrahtete NOR-Gatter bilden ein Set-Reset-Latch, das sich merkt, welche Taste zuletzt gedrückt wurde. Er wird auch für einfache Oszillatoren genutzt.
