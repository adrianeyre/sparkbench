<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **MCP23017** fügt über I2C sechzehn Pins hinzu, in zwei Ports zu je acht: **GPA0**–**GPA7** und **GPB0**–**GPB7**. Jeder Pin kann Eingang oder Ausgang sein, und jeder Eingang kann einen schwachen Pull-up einschalten, sodass ein Taster nach Masse nichts weiter braucht.

Die Ausgänge treiben in beide Richtungen und können eine LED von beiden Seiten zum Leuchten bringen. **INTA** und **INTB** melden der Platine, wenn sich ein Eingang ändert, und merken sich, welcher Pin sich geändert hat und wie der Port in diesem Moment aussah.

**A0**, **A1** und **A2** legen seine Adresse von 0x20 bis 0x27 fest. **RESET** muss auf HIGH gehalten werden, sonst bleibt der Chip im Reset und antwortet nicht. Er läuft mit 1,8 V bis 5,5 V.

Man nutzt ihn für große Tasterfelder, LED-Reihen und alles, was mehr Pins braucht, als eine Platine hat.
