<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **TMC2208** ist ein Schrittmotortreiber, der fast lautlos ist. Er passt in denselben StepStick-Sockel wie ein A4988.

VIO nimmt die 3,3 V oder 5 V des Boards auf. VM nimmt die Motorversorgung auf, bis 36 V. EN low schaltet ihn ein.

Jeder Impuls auf STEP bewegt den Motor um einen Mikroschritt. DIR legt die Drehrichtung fest.

MS1 und MS2 wählen 8, 2, 4 oder 16 Mikroschritte pro Schritt. Sind beide low, nutzt er 8.
