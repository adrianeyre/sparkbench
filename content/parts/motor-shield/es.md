<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **shield de motores** es un shield que se apila sobre una placa estilo Uno o Mega y mueve motores. Lleva dos chips controladores de motor L293D y un chip latch 74HC595. Juntos manejan cuatro motores de corriente continua (M1 a M4) o dos motores paso a paso (M1 con M2, y M3 con M4), cada uno hacia delante o hacia atrás a su propia velocidad.

Los sentidos de giro de los motores viajan como un byte a través del latch por los pines 8, 4, 12 y 7. La velocidad de cada motor de corriente continua es PWM en su propio pin: 11 para M1, 3 para M2, 6 para M3 y 5 para M4. Dos conectores de servo están en los pines 10 (SER1) y 9 (SERVO_2).

Los motores necesitan más corriente de la que puede dar el USB de la placa, así que tienen su propia alimentación en el borne **EXT_PWR**. Sin nada en EXT_PWR, los motores no giran. En C usas la biblioteca `AFMotor`: `AF_DCMotor motor(1);`, luego `motor.setSpeed(200);` y `motor.run(FORWARD);`.
