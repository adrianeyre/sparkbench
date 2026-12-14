<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **microSD-Kartenmodul** nimmt eine microSD-Karte auf, damit eine Platine Dateien darauf speichern kann, zum Beispiel ein Protokoll der Messwerte alle paar Sekunden. Die Platine spricht über SPI mit der Karte: SCK, MOSI, MISO und CS. Dateien, die du schreibst, erscheinen im Bereich **SD-Karte**, während der Lauf weitergeht, und dort kannst du sie lesen oder herunterladen.

Es sitzt auf einer kleinen blauen Platine mit einer sechspoligen Stiftleiste: GND, VCC, MISO, MOSI, SCK und CS. Eine Karte braucht 3,3 V, daher hat die Platine einen Regler und einen Pegelwandler. Gib VCC 5 V: Bei 3,3 V kommt der Regler nicht mit, und die Karte bleibt stumm. Die Eingangs-Pins vertragen 5-V-Signale, und MISO antwortet mit 3,3 V, was 5-V-Platinen noch als HIGH lesen.

Die Karte hier ist nur gespielt: Sie enthält ein FAT-ähnliches Dateisystem, das im Lauf lebt. Drücke **Zurücksetzen**, und die Karte ist wieder leer. Wenn du die Karte herausnimmst oder den Strom abschaltest, bleiben ihre Dateien erhalten. Eine Karte wird in Blöcken zu 512 Bytes beschrieben, daher kommt Text erst an, wenn die Datei geleert (flush) oder geschlossen wird.
