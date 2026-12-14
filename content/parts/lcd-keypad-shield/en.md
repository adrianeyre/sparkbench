<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

An **LCD keypad shield** is a Shield with a 16x2 character LCD and five buttons: SELECT, LEFT, UP, DOWN and RIGHT. It stacks onto an Uno- or Mega-style board, so you get a screen and a menu keypad with no wiring at all.

The LCD uses pins 8 (RS), 9 (E) and 4 to 7 (D4 to D7), so in C you write `LiquidCrystal lcd(8, 9, 4, 5, 6, 7);`. A small trimmer sets the contrast.

All five buttons share one pin, A0. Each button joins A0 to ground at a different point on a chain of resistors (a resistor ladder), so each gives a different voltage. `analogRead(A0)` reads about 0 for RIGHT, 145 for UP, 329 for DOWN, 505 for LEFT, 741 for SELECT and 1023 for none. Your program checks which range the number falls in.
