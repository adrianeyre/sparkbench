<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **TEA5767-Modul** ist ein **UKW-Radio**, das ein Board über **I2C** unter der Adresse **0x60** abstimmt. Zum Abstimmen schreibt das Programm **5 Bytes** mit der Frequenz (als PLL-Zahl) und Einstellungen wie Stummschaltung und Mono; es gibt keine Register, auf die man zeigen muss. Liest es 5 Bytes zurück, erfährt es, ob das Radio abgestimmt ist, den **Signalpegel** (0–15) und ob der Sender in **Stereo** ist.

Hier hört es ein paar simulierte Sender im UKW-Band, 87,5–108 MHz. Stimmst du in die Nähe eines Senders ab, springt der Pegel nach oben; zwischen den Sendern gibt es nur schwaches Rauschen. Ein Suchlauf findet den nächsten Sender von allein.

Es läuft mit **3,3 V oder 5 V**, mit seinem Kopfhörerverstärker und der Antennenbuchse auf der Platine. Es passt zu Tischradios und zu Empfängern mit Anzeige und Tasten zum Abstimmen.
