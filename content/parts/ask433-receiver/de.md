<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **433-MHz-Empfänger** ist die hörende Hälfte der 433-MHz-Funkverbindung. Wenn ein 433-MHz-Sender auf derselben Frequenz sendet, kopiert der Empfänger dessen Impulse auf seinen Pin DATA, so sieht das empfangende Board dieselben HIGHs und LOWs, die das sendende Board erzeugt hat.

Er ist eine lange grüne Platine mit vier Pins: VCC, DATA, DATA und GND (die beiden DATA-Pins sind verbunden). Er braucht 5 V: Unter etwa 4,5 V hört er nichts. Seine grüne Spule mit dem Messingkern stimmt ihn ab, und sein LM358-Chip macht aus dem schwachen Funksignal saubere Logikpegel. Ein 17 cm langer Draht am ANT-Loch hilft.

Wenn nichts sendet, dreht der Empfänger seine Verstärkung ganz hoch, und DATA rattert mit zufälligem Rauschen. Deshalb nutzt ein Programm die RadioHead-Bibliothek (`RH_ASK`): Sie wartet auf ein Startmuster, entschlüsselt die Nachricht und prüft ihre Summe, so wird das Rauschen ignoriert. Sender und Empfänger müssen dieselbe Geschwindigkeit nutzen, zum Beispiel 2000 Bit pro Sekunde. Er passt zu Türklingeln, Fernbedienungen und Sensor-Funkbaken.
