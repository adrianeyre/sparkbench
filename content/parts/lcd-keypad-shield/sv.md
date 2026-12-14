<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **LCD-knappsatsshield** är en Shield med en teckendisplay (LCD) på 16x2 och fem knappar: SELECT, LEFT, UP, DOWN och RIGHT. Den staplas ovanpå ett kort i Uno- eller Mega-stil, så du får en skärm och en menyknappsats helt utan kopplingar.

Displayen använder stift 8 (RS), 9 (E) och 4 till 7 (D4 till D7), så i C skriver du `LiquidCrystal lcd(8, 9, 4, 5, 6, 7);`. En liten trimpotentiometer ställer in kontrasten.

Alla fem knapparna delar ett stift, A0. Varje knapp kopplar A0 till jord på ett eget ställe i en kedja av motstånd (en motståndsstege), så varje knapp ger en egen spänning. `analogRead(A0)` läser ungefär 0 för RIGHT, 145 för UP, 329 för DOWN, 505 för LEFT, 741 för SELECT och 1023 för ingen. Ditt program kollar vilket intervall talet hamnar i.
