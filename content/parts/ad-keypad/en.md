<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

An **AD keypad** puts 5 buttons on one analog Pin. A chain of resistors sits behind the buttons, so each button pulls OUT down to its own voltage.

With no button pressed, OUT is at the supply and analogRead gives 1023. Button 1 pulls it right down to about 0. The other buttons give about 145, 330, 505 and 740. The Program reads OUT and checks which range the reading is in.

If two buttons are pressed together, the one nearest the start of the chain wins.

On the Bench, press a button during a Run to hold it down.
