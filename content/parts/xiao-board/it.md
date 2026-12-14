<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **scheda in stile XIAO** è una scheda a 3,3 V grande come un pollice, costruita attorno al SAMD21, un chip ARM. Ha 11 pin, da D0 a D10, lungo due bordi, con mezzi fori così si può anche saldare piatta sopra un'altra scheda.

Il pin A0 (D0) è un **DAC**: analogWrite su di esso dà una vera tensione da 0 a 3,3 V. Tutti gli altri pin possono leggere tensioni analogiche, e quasi tutti possono fare PWM.

Funziona con C o MicroPython, che chiama i suoi pin da A0_D0 a A10_D10. Il suo LED utente giallo si accende quando il suo pin è LOW. I suoi pin accettano solo 3,3 V.
