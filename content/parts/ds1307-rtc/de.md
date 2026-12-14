<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **DS1307** ist eine Echtzeituhr: ein Chip, der Sekunden, Minuten, Stunden, Tage, Monate und Jahre zählt und einer Platine über I2C unter Adresse 0x68 Datum und Uhrzeit mitteilt. Die eigene Uhr einer Platine fängt bei jedem Einschalten bei null an. Diese hier läuft weiter.

Er sitzt auf einer kleinen blauen Platine mit einem Halter für eine CR2032-Knopfzelle. Solange die Platine Strom hat, läuft die Uhr über VCC. Fällt der Strom aus, läuft sie mit der Zelle weiter, sodass die Zeit beim Wiedereinschalten noch stimmt. Nimmst du die Zelle heraus (schalte **Knopfzelle eingesetzt** aus), geht die Zeit bei jedem Stromausfall verloren: Die Uhr beginnt wieder, angehalten, am 1. Januar 2000, bis ein Programm sie stellt.

Im Simulator startet die Uhr mit dem echten Datum und der echten Uhrzeit, wenn der Lauf beginnt, und zählt in der Geschwindigkeit des Laufs. Ihr SQW-Pin kann ein Rechtecksignal liefern, 1 Hz für einen blinkenden Doppelpunkt auf einem Zifferblatt. Sie braucht etwa 5 V: Unterhalb des 1,25-Fachen ihrer 3-V-Zelle (etwa 3,75 V) schaltet sie auf die Zelle um und antwortet nicht mehr, daher reicht eine 3,3-V-Versorgung nicht.

Sie eignet sich für Uhren, Timer und Datenlogger, die die Zeit auch im ausgesteckten Zustand behalten müssen.
