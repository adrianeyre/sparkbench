<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Shield LCD z klawiaturą** to shield ze znakowym wyświetlaczem LCD 16x2 i pięcioma przyciskami: SELECT, LEFT, UP, DOWN i RIGHT. Nakłada się go na płytkę typu Uno lub Mega, więc dostajesz ekran i klawiaturę do menu bez żadnych przewodów.

LCD używa pinów 8 (RS), 9 (E) i od 4 do 7 (od D4 do D7), więc w C piszesz `LiquidCrystal lcd(8, 9, 4, 5, 6, 7);`. Mały potencjometr montażowy ustawia kontrast.

Wszystkie pięć przycisków dzieli jeden pin, A0. Każdy przycisk łączy A0 z masą w innym miejscu łańcucha rezystorów (drabinki rezystorowej), więc każdy daje inne napięcie. `analogRead(A0)` odczytuje około 0 dla RIGHT, 145 dla UP, 329 dla DOWN, 505 dla LEFT, 741 dla SELECT i 1023, gdy żaden nie jest wciśnięty. Twój Program sprawdza, w którym zakresie jest liczba.
