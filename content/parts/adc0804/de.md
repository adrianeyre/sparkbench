<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **ADC0804** ist ein 8-Bit-Analog-Digital-Wandler (ADC). Er wandelt die Spannung zwischen VIN(+) und VIN(−) in eine Zahl von 0 bis 255 um und legt alle acht Bits gleichzeitig an seine Pins DB0 bis DB7. Das ist ein paralleler Ausgang: kein Bus, nur acht Drähte.

Er ist ein Chip mit 20 Pins und läuft mit 5 V. Drei Steuerleitungen sprechen mit dem Board. Ein Impuls an **WR** startet eine Messung, **INTR** geht auf LOW, wenn sie fertig ist, und wenn du **RD** auf LOW ziehst, liegt die Zahl an den Daten-Pins. Dafür muss **CS** auf LOW sein. VREF/2 legt den ganzen Bereich fest: Bleibt er offen, liegt er bei der Hälfte von VCC, also ergibt 5 V den Wert 255. Seinen Takt bekommt er von einem Widerstand und einem Kondensator an CLK R und CLK IN, und eine Messung dauert etwa 100 µs.

Er zeigt, wie ein Wandler sein Ergebnis übergibt. Wenn WR mit INTR verbunden ist und CS und RD an Masse liegen, läuft er von allein, und LEDs an seinen Daten-Pins zählen hoch, während die Spannung steigt. Seine Ausgänge schwingen bis 5 V, das ist zu viel für ein 3,3-V-Board.
