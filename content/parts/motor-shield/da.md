<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **motor-shield** er et shield, der sættes oven på et board i Uno- eller Mega-stil og kører motorer. Det har to L293D-motordriverchips og en 74HC595-latchchip. Sammen driver de fire DC-motorer (M1 til M4) eller to stepmotorer (M1 med M2 og M3 med M4), hver frem eller tilbage med sin egen hastighed.

Motorernes retninger sendes som én byte gennem latchen på ben 8, 4, 12 og 7. Hver DC-motors hastighed er PWM på sit eget ben: 11 for M1, 3 for M2, 6 for M3 og 5 for M4. To servostik sidder på ben 10 (SER1) og 9 (SERVO_2).

Motorer trækker mere strøm, end boardets USB kan give, så de får deres egen forsyning på **EXT_PWR**-terminalen. Er der intet på EXT_PWR, drejer motorerne ikke. I C bruger du `AFMotor`-biblioteket: `AF_DCMotor motor(1);` og så `motor.setSpeed(200);` og `motor.run(FORWARD);`.
