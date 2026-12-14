<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **motor shield** è uno Shield che si impila sopra una scheda in stile Uno o Mega e fa girare i motori. Porta due chip driver per motori L293D e un chip latch 74HC595. Insieme pilotano quattro motori DC (da M1 a M4) o due motori passo-passo (M1 con M2, e M3 con M4), ognuno avanti o indietro alla sua velocità.

Le direzioni dei motori viaggiano come un byte attraverso il latch sui pin 8, 4, 12 e 7. La velocità di ogni motore DC è PWM sul suo pin: 11 per M1, 3 per M2, 6 per M3 e 5 per M4. Due connettori per servo stanno sui pin 10 (SER1) e 9 (SERVO_2).

I motori chiedono più corrente di quella che la USB della scheda può dare, quindi hanno la loro alimentazione sul morsetto **EXT_PWR**. Se non c'è niente su EXT_PWR, i motori non girano. In C usi la libreria `AFMotor`: `AF_DCMotor motor(1);`, poi `motor.setSpeed(200);` e `motor.run(FORWARD);`.
