<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **LCD keypad shield** è uno Shield con un display LCD a caratteri 16x2 e cinque pulsanti: SELECT, LEFT, UP, DOWN e RIGHT. Si impila sopra una scheda in stile Uno o Mega, così hai uno schermo e una tastiera per i menu senza nessun filo.

L'LCD usa i pin 8 (RS), 9 (E) e da 4 a 7 (da D4 a D7), quindi in C scrivi `LiquidCrystal lcd(8, 9, 4, 5, 6, 7);`. Un piccolo trimmer regola il contrasto.

Tutti e cinque i pulsanti condividono un solo pin, A0. Ogni pulsante collega A0 a massa in un punto diverso di una catena di resistenze (una scala di resistenze), quindi ognuno dà una tensione diversa. `analogRead(A0)` legge circa 0 per RIGHT, 145 per UP, 329 per DOWN, 505 per LEFT, 741 per SELECT e 1023 per nessuno. Il tuo programma controlla in quale intervallo cade il numero.
