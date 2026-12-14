<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **Nixie-Röhre** ist eine Glasröhre, die mit Neongas gefüllt ist. Darin sind zehn dünne Metallkathoden, jede in die Form einer Ziffer von 0 bis 9 gebogen, hintereinander gestapelt, mit einer feinen Gitteranode drumherum. Diese hier hat außerdem zwei winzige Dezimalpunkte.

Lege etwa **170 V** über einen Widerstand (10 bis 15 kΩ) an die Anode und zieh eine Kathode auf 0 V: Das Gas um diese Kathode leuchtet orange, in der Form ihrer Ziffer. Das Leuchten braucht etwa 140 V, und der Widerstand stellt einen Strom von etwa 2,5 mA ein. Ohne den Widerstand läuft der Strom davon und verbrennt die Kathode.

Ein Board kann 170 V nicht mit seinen eigenen Pins schalten. Echte Uhren benutzen einen Treiberchip oder Hochspannungstransistoren, um jede Kathode auf low zu ziehen.

**Sicherheit:** 170 V können einen schmerzhaften, gefährlichen Schlag geben. Berühre im echten Leben niemals die Anode oder die Anschlussdrähte der Röhre, solange sie unter Spannung steht.

Sie wird für warm leuchtende Retro-Uhren verwendet.
