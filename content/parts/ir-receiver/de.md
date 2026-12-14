<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **IR-Empfänger** fängt das unsichtbare Infrarotlicht (IR) einer Fernbedienung auf. Er hört nur auf Licht, das 38.000-mal pro Sekunde flackert (38 kHz), sodass Sonnenlicht und Lampen ihn nicht täuschen. Er entfernt das Flackern und liefert dir nur das Muster der Impulspakete.

Er ist eine kleine schwarze Kuppel auf drei Beinchen. Mit der Kuppel zu dir sind die Beinchen OUT, GND und VCC, in dieser Reihenfolge. Er arbeitet mit 2,7 V bis 5,5 V. OUT liegt auf HIGH und geht auf LOW, solange jeder Impuls dauert, er ist also **active low**.

Eine Fernbedienung sendet eine **IR-Nachricht** im NEC-Code. Sie beginnt mit einem 9-ms-Impuls und einer 4,5-ms-Pause. Dann kommen 32 Bits: die Adresse, die umgekehrte Adresse, der Befehl und der umgekehrte Befehl. Kurze Pausen zwischen den Impulsen bedeuten 0 und lange Pausen bedeuten 1. Solange eine Taste gehalten wird, sendet die Fernbedienung stattdessen einen kurzen Wiederholcode.

Auf der Werkbank hört jeder IR-Empfänger, der nicht abgedeckt ist, jede IR-Nachricht, du musst also nichts ausrichten. Hake seine Einstellung **Abgedeckt** an, um eine Hand darüberzulegen: Dann hört er nichts.

Nutze ihn, um Lampen, Roboter und Menüs mit einer Fernbedienung zu steuern oder um ein Board mit einer Infrarot-LED Nachrichten an ein anderes senden zu lassen.
