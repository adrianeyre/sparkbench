<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **motorshield** är en Shield som staplas ovanpå ett kort i Uno- eller Mega-stil och driver motorer. Den har två L293D-motordrivarchip och ett 74HC595-låschip. Tillsammans driver de fyra likströmsmotorer (M1 till M4) eller två stegmotorer (M1 med M2, och M3 med M4), var och en framåt eller bakåt i sin egen fart.

Motorernas riktningar färdas som en byte genom låset på stift 8, 4, 12 och 7. Varje likströmsmotors fart är PWM på ett eget stift: 11 för M1, 3 för M2, 6 för M3 och 5 för M4. Två servokontakter sitter på stift 10 (SER1) och 9 (SERVO_2).

Motorer drar mer ström än kortets USB kan ge, så de får en egen matning på plinten **EXT_PWR**. Med inget på EXT_PWR snurrar inte motorerna. I C använder du biblioteket `AFMotor`: `AF_DCMotor motor(1);`, sedan `motor.setSpeed(200);` och `motor.run(FORWARD);`.
