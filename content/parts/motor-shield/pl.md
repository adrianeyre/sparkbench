<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Shield silników** to shield, który nakłada się na płytkę typu Uno lub Mega i steruje silnikami. Ma dwa układy sterowników silników L293D i układ zatrzasku 74HC595. Razem sterują czterema silnikami DC (od M1 do M4) albo dwoma silnikami krokowymi (M1 z M2 oraz M3 z M4), każdym do przodu albo do tyłu z własną prędkością.

Kierunki silników wędrują jako jeden bajt przez zatrzask na pinach 8, 4, 12 i 7. Prędkość każdego silnika DC to PWM na osobnym pinie: 11 dla M1, 3 dla M2, 6 dla M3 i 5 dla M4. Dwa złącza serw są na pinach 10 (SER1) i 9 (SERVO_2).

Silniki pobierają więcej prądu, niż może dać USB płytki, więc dostają własne zasilanie na zacisku **EXT_PWR**. Gdy na EXT_PWR nic nie ma, silniki się nie kręcą. W C używasz biblioteki `AFMotor`: `AF_DCMotor motor(1);`, potem `motor.setSpeed(200);` i `motor.run(FORWARD);`.
