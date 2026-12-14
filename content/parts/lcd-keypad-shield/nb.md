<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **LCD keypad shield** er et Shield med en tegn-LCD på 16x2 og fem knapper: SELECT, LEFT, UP, DOWN og RIGHT. Det stables oppå et Uno- eller Mega-lignende kort, så du får en skjerm og et menytastatur helt uten ledninger.

LCD-en bruker pinne 8 (RS), 9 (E) og 4 til 7 (D4 til D7), så i C skriver du `LiquidCrystal lcd(8, 9, 4, 5, 6, 7);`. Et lite trimpotensiometer stiller inn kontrasten.

Alle fem knappene deler én pinne, A0. Hver knapp kobler A0 til jord på et eget sted i en kjede av motstander (en motstandsstige), så hver gir en egen spenning. `analogRead(A0)` leser omtrent 0 for RIGHT, 145 for UP, 329 for DOWN, 505 for LEFT, 741 for SELECT og 1023 for ingen. Programmet ditt sjekker hvilket område tallet havner i.
