<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **JSN-SR04T** ist ein wasserdichter Ultraschall-Abstandssensor. Ein versiegelter Schallwandler an einem 2,5 m langen Kabel sendet einen Schallstoß und lauscht mit demselben Wandler auf sein Echo; eine Steuerplatine misst die Zeit. Er nutzt dieselben Pins wie der HC-SR04: Ein 10-µs-Puls an **Trig** startet eine Messung, und **Echo** bleibt für die Hin- und Rückreise des Schalls auf high.

Die Steuerplatine hat vier Pins: 5V, Trig, Echo und GND, und läuft mit 3 V bis 5,5 V. Sie misst von etwa **25 cm bis 4,5 m**. Näher als 25 cm schwingt der Wandler noch von seinem eigenen Schallstoß nach, also kann er das Echo nicht hören: Das ist sein toter Bereich.

Er passt zu Füllständen in Wassertanks, Einparkhilfen für Autos und Robotern im Freien. Auf einem Roboter in der Arena misst er den echten Abstand nach vorn.
