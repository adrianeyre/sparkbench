<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **Schrittmotortreiber A4988** ist eine kleine Platine, die einen bipolaren Schrittmotor wie den NEMA 17 antreibt. Jeder Impuls auf STEP bewegt den Motor um einen Schritt, und DIR legt die Richtung fest.

MS1, MS2 und MS3 wählen die Mikroschritte: volle, halbe, Viertel-, Achtel- oder Sechzehntelschritte für eine sanftere Bewegung. Ein kleiner Einsteller legt die Strombegrenzung fest, um den Motor zu schützen. Die Logik wird über VDD versorgt und der Motor über VMOT, 8 bis 35 V. Die Motorversorgung ohne die Logikversorgung einzuschalten ist ein Fehler.

Er ist der Treiber in vielen 3D-Druckern und CNC-Maschinen.
