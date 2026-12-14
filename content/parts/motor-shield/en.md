<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **motor shield** is a Shield that stacks onto an Uno- or Mega-style board and runs motors. It carries two L293D motor driver chips and a 74HC595 latch chip. Together they drive four DC motors (M1 to M4) or two stepper motors (M1 with M2, and M3 with M4), each forwards or backwards at its own speed.

The motors' directions travel as one byte through the latch on pins 8, 4, 12 and 7. Each DC motor's speed is PWM on its own pin: 11 for M1, 3 for M2, 6 for M3 and 5 for M4. Two servo headers sit on pins 10 (SER1) and 9 (SERVO_2).

Motors take more current than the board's USB can give, so they get their own supply on the **EXT_PWR** terminal. With nothing on EXT_PWR, the motors don't turn. In C you use the `AFMotor` library: `AF_DCMotor motor(1);`, then `motor.setSpeed(200);` and `motor.run(FORWARD);`.
