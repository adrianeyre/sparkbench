<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **motor shield** er et Shield som stables oppå et Uno- eller Mega-lignende kort og driver motorer. Det har to L293D-motordriverbrikker og en 74HC595-låsebrikke. Sammen driver de fire DC-motorer (M1 til M4) eller to trinnmotorer (M1 med M2, og M3 med M4), hver forover eller bakover i sin egen fart.

Retningene til motorene sendes som én byte gjennom låsebrikken på pinne 8, 4, 12 og 7. Farten til hver DC-motor er PWM på sin egen pinne: 11 for M1, 3 for M2, 6 for M3 og 5 for M4. To servokontakter sitter på pinne 10 (SER1) og 9 (SERVO_2).

Motorer trenger mer strøm enn USB-en på kortet kan gi, så de får egen strømforsyning på **EXT_PWR**-klemmen. Uten noe på EXT_PWR går ikke motorene rundt. I C bruker du `AFMotor`-biblioteket: `AF_DCMotor motor(1);`, så `motor.setSpeed(200);` og `motor.run(FORWARD);`.
