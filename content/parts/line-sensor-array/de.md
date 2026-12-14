<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **5-Kanal-Liniensensorleiste** ist eine Platine mit fünf Reflexsensoren in einer Reihe an ihrer Vorderkante, alle nach unten gerichtet. Jeder strahlt Infrarotlicht auf den Boden und misst, wie viel zurückkommt, sodass ein Roboter erkennen kann, wo eine dunkle Linie unter ihm liegt: links, in der Mitte oder rechts.

Jeder Kanal hat zwei Ausgänge. Sein analoger Ausgang (A1 bis A5) ist eine Spannung, die über einer dunklen Fläche steigt und über einer hellen fällt. Sein digitaler Ausgang (D1 bis D5) kommt von einem Komparator: Er geht über einer dunklen Linie auf high und über hellem Boden auf low, und die kleine LED des Kanals leuchtet, solange er eine helle Fläche sieht. Der blaue Trimmer stellt die Empfindlichkeit ein: Drehst du ihn auf, zählen mehr Flächen als dunkel. Versorge ihn mit 3,3 V oder 5 V; die Ausgänge schwingen bis zur Versorgung.

Er wird in linienfolgenden Robotern eingesetzt: Lies die fünf digitalen Ausgänge, um auf die Linie zuzusteuern, oder die analogen Ausgänge, um ihre Mitte genauer zu finden.
