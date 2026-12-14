<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **CD4026** ist ein Dezimalzähler, der eine 7-Segment-Anzeige selbst ansteuert. Verbinde seine Ausgänge a bis g mit einer Anzeige mit gemeinsamer Kathode.

Jedes Mal, wenn CLK von low auf high geht, zählt er eins weiter und zeigt die neue Ziffer. Nach 9 zeigt er wieder 0.

DEI muss high sein, damit die Anzeige leuchtet. CO geht auf high, wenn er von 9 auf 0 springt, damit kann er den Chip für die nächste Ziffer takten. RST auf high setzt ihn auf 0.

Er ist ein CMOS-Chip, der mit 3 V bis 15 V läuft. Seine Ausgänge sind schwach, deshalb leuchtet eine Anzeige daran nur schwach, braucht aber keine Widerstände.
