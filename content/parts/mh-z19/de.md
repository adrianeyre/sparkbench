<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **MH-Z19** misst Kohlendioxid (CO₂) mit Infrarotlicht (NDIR): CO₂ schluckt eine Farbe des Infrarotlichts, also gilt: Je weniger von diesem Licht seine goldfarbene Kammer durchquert, desto mehr CO₂ ist da. Er misst 400 bis 5000 ppm. Frische Außenluft hat etwa 420 ppm; ein stickiges Klassenzimmer kann über 1500 kommen.

Er antwortet seriell mit 9600 Baud auf Befehle aus 9 Bytes (mit 3,3-V-Pegeln, also funktioniert er mit 5-V- und 3,3-V-Boards) und gibt den Wert auch als PWM aus: high für 2 ms plus 1 ms für je 5 ppm in jedem Zyklus von 1004 ms, gelesen mit pulseIn. Er braucht 5 V und heizt etwa eine Minute lang vor; bis dahin liest er 400 ppm. Hältst du HD 7 Sekunden lang auf low, wird der aktuelle Wert als 400 ppm festgelegt.

Er passt zu CO₂-Messern, die einem Raum sagen, wann man ein Fenster öffnen sollte.
