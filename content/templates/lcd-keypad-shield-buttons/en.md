<!-- Template. Words only: the Circuit is in lcd-keypad-shield-buttons.json. -->

## title

Buttons on an LCD keypad shield

## summary

An LCD keypad shield on an Uno-style board shows which of its five buttons is held, read from one analogue pin, A0.

## run

Press **Run**, then hold each button on the shield. The LCD shows its name and the number `analogRead(A0)` gives: about 0 for RIGHT, 145 UP, 329 DOWN, 505 LEFT and 741 SELECT.
