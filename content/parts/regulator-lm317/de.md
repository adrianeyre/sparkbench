<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **LM317** ist ein Regler, den du einstellen kannst. Er hält 1,25 V zwischen seinen Beinchen OUT und ADJ. Zwei Widerstände legen die Spannung fest, die du bekommst.

Setze R1, etwa 240 Ω, von OUT nach ADJ. Setze R2 von ADJ nach Masse. Dann ist OUT 1,25 V mal (1 + R2 / R1). Mit R2 bei 720 Ω bekommst du 5 V.

Der Eingang muss etwa 2 V höher sein als der Ausgang. Ist er das nicht, sackt der Ausgang ab. Der Chip begrenzt seinen Strom außerdem auf etwa 2 A. Wird er zu heiß, regelt er sich herunter, bis er abkühlt.

Seine Beinchen sind ADJ, OUT und IN, und das ist nicht die Reihenfolge eines 7805. Du nutzt ihn für ein Labornetzteil, das du hoch- und herunterdrehen kannst.
