<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **LCD-Keypad-Shield** ist ein Shield mit einem 16x2-Zeichen-LCD und fünf Tasten: SELECT, LEFT, UP, DOWN und RIGHT. Es wird auf ein Board im Uno- oder Mega-Stil gesteckt, sodass du einen Bildschirm und ein Menü-Tastenfeld ganz ohne Verdrahtung bekommst.

Das LCD nutzt die Pins 8 (RS), 9 (E) und 4 bis 7 (D4 bis D7), also schreibst du in C `LiquidCrystal lcd(8, 9, 4, 5, 6, 7);`. Ein kleiner Trimmer stellt den Kontrast ein.

Alle fünf Tasten teilen sich einen Pin, A0. Jede Taste verbindet A0 an einer anderen Stelle einer Kette aus Widerständen (einer Widerstandsleiter) mit Masse, also ergibt jede eine andere Spannung. `analogRead(A0)` liest etwa 0 für RIGHT, 145 für UP, 329 für DOWN, 505 für LEFT, 741 für SELECT und 1023 für keine. Dein Programm prüft, in welchem Bereich die Zahl liegt.
