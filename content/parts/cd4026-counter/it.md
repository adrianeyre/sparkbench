<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **CD4026** è un contatore decimale che pilota da solo un display a 7 segmenti. Collega le sue uscite da a a g a un display a catodo comune.

Ogni volta che CLK passa da basso ad alto, conta uno in più e mostra la nuova cifra. Dopo 9 mostra di nuovo 0.

DEI deve essere alto per accendere il display. CO va alto quando passa da 9 a 0, così può dare il clock al chip della cifra successiva. RST alto lo riporta a 0.

È un chip CMOS che funziona da 3 V a 15 V. Le sue uscite sono deboli, quindi un display collegato è poco luminoso ma non ha bisogno di resistenze.
