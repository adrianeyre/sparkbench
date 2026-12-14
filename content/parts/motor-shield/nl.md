<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **motorshield** is een shield dat bovenop een Uno- of Mega-achtig board past en motoren aanstuurt. Het draagt twee L293D-motordriverchips en een 74HC595-latchchip. Samen sturen ze vier gelijkstroommotoren (M1 tot M4) of twee stappenmotoren (M1 met M2, en M3 met M4) aan, elk vooruit of achteruit op zijn eigen snelheid.

De richtingen van de motoren gaan als één byte door de latch op de pinnen 8, 4, 12 en 7. De snelheid van elke gelijkstroommotor is PWM op een eigen pin: 11 voor M1, 3 voor M2, 6 voor M3 en 5 voor M4. Twee servoaansluitingen zitten op pin 10 (SER1) en 9 (SERVO_2).

Motoren trekken meer stroom dan de USB van het board kan geven, dus ze krijgen een eigen voeding op de klem **EXT_PWR**. Zonder iets op EXT_PWR draaien de motoren niet. In C gebruik je de `AFMotor`-bibliotheek: `AF_DCMotor motor(1);`, dan `motor.setSpeed(200);` en `motor.run(FORWARD);`.
