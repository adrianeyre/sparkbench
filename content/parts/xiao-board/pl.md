<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Płytka typu XIAO** to płytka 3,3 V wielkości kciuka, zbudowana wokół SAMD21, układu ARM. Ma 11 pinów, od D0 do D10, wzdłuż dwóch krawędzi, z półotworami, więc można ją też przylutować płasko do innej płytki.

Pin A0 (D0) to **DAC**: analogWrite na nim daje prawdziwe napięcie od 0 do 3,3 V. Każdy inny pin może odczytywać napięcia analogowe, a większość potrafi PWM.

Działa w C albo MicroPythonie, który nazywa jej piny od A0_D0 do A10_D10. Żółta dioda LED użytkownika świeci, gdy jej pin jest w stanie LOW. Jej piny wytrzymują tylko 3,3 V.
