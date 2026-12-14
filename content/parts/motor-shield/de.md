<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Motor-Shield** ist ein Shield, das du auf ein Board im Uno- oder Mega-Stil steckst und das Motoren antreibt. Es trägt zwei L293D-Motortreiberchips und einen 74HC595-Latch-Chip. Zusammen treiben sie vier Gleichstrommotoren (M1 bis M4) oder zwei Schrittmotoren (M1 mit M2 und M3 mit M4) an, jeden vorwärts oder rückwärts mit eigener Geschwindigkeit.

Die Drehrichtungen der Motoren wandern als ein Byte durch den Latch an den Pins 8, 4, 12 und 7. Die Geschwindigkeit jedes Gleichstrommotors ist PWM an einem eigenen Pin: 11 für M1, 3 für M2, 6 für M3 und 5 für M4. Zwei Servo-Anschlüsse liegen an den Pins 10 (SER1) und 9 (SERVO_2).

Motoren brauchen mehr Strom, als der USB-Anschluss des Boards liefern kann, deshalb bekommen sie eine eigene Versorgung an der Klemme **EXT_PWR**. Liegt an EXT_PWR nichts an, drehen sich die Motoren nicht. In C nutzt du die Bibliothek `AFMotor`: `AF_DCMotor motor(1);`, dann `motor.setSpeed(200);` und `motor.run(FORWARD);`.
