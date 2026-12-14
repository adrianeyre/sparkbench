<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **LCD-tastatur-shield** er et shield med en 16x2-tegn-LCD og fem knapper: SELECT, LEFT, UP, DOWN og RIGHT. Det sættes oven på et board i Uno- eller Mega-stil, så du får en skærm og et menutastatur helt uden ledninger.

LCD'en bruger ben 8 (RS), 9 (E) og 4 til 7 (D4 til D7), så i C skriver du `LiquidCrystal lcd(8, 9, 4, 5, 6, 7);`. En lille trimmer indstiller kontrasten.

Alle fem knapper deler ét ben, A0. Hver knap forbinder A0 til stel på et forskelligt sted i en kæde af modstande (en modstandsstige), så hver giver en forskellig spænding. `analogRead(A0)` læser ca. 0 for RIGHT, 145 for UP, 329 for DOWN, 505 for LEFT, 741 for SELECT og 1023 for ingen. Dit program tjekker, hvilket område tallet falder i.
