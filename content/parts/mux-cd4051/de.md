<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **CD4051** ist ein analoger Multiplexer: ein elektronischer Drehschalter mit acht Stellungen. Drei Adressleitungen, A, B und C, wählen einen der Kanäle 0 bis 7 und verbinden ihn mit COM. Signale gehen in beide Richtungen, sodass er einen analogen Pin auf acht Regler oder Sensoren aufteilen oder ein Signal an einen von acht Orten senden kann.

Er ist ein Chip mit 16 Pins und läuft mit 3 bis 18 V zwischen VDD und VSS. INH auf HIGH schaltet jeden Schalter ab. VEE ist die niedrigste Spannung, die ein Signal erreichen darf; leg ihn an VSS für Signale zwischen 0 V und VDD. Jeder Schalter hat eingeschaltet etwa hundert Ohm, daher eignet er sich für Spannungen und kleine Ströme, nicht für Motoren oder helle Lampen.

Um einen Kanal zu lesen, setze A, B und C auf seine Nummer in Binär, warte einen Moment auf den Schalter und lies dann COM.
