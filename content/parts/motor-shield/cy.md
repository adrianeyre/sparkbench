<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Tarian (Shield) sy'n pentyrru ar fwrdd arddull Uno neu Mega ac yn rhedeg moduron yw **tarian modur**. Mae'n cario dau sglodyn gyrrwr modur L293D a sglodyn clicied 74HC595. Gyda'i gilydd maen nhw'n gyrru pedwar modur DC (M1 i M4) neu ddau fodur stepiwr (M1 gydag M2, ac M3 gydag M4), pob un ymlaen neu yn ôl ar ei gyflymder ei hun.

Mae cyfeiriadau'r moduron yn teithio fel un beit drwy'r glicied ar binnau 8, 4, 12 a 7. Mae cyflymder pob modur DC yn PWM ar ei bin ei hun: 11 ar gyfer M1, 3 ar gyfer M2, 6 ar gyfer M3 a 5 ar gyfer M4. Mae dau bennawd servo ar binnau 10 (SER1) a 9 (SERVO_2).

Mae moduron yn cymryd mwy o gerrynt nag y gall USB y bwrdd ei roi, felly maen nhw'n cael eu cyflenwad eu hunain ar y derfynell **EXT_PWR**. Heb ddim ar EXT_PWR, nid yw'r moduron yn troi. Mewn C rydych chi'n defnyddio'r llyfrgell `AFMotor`: `AF_DCMotor motor(1);`, yna `motor.setSpeed(200);` a `motor.run(FORWARD);`.
