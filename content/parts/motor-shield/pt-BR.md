<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **shield de motores** é um Shield que se encaixa por cima de uma placa estilo Uno ou Mega e aciona motores. Ele tem dois chips de driver de motor L293D e um chip de trava 74HC595. Juntos, eles acionam quatro motores DC (M1 a M4) ou dois motores de passo (M1 com M2, e M3 com M4), cada um para frente ou para trás na sua própria velocidade.

As direções dos motores viajam como um byte pela trava nos pinos 8, 4, 12 e 7. A velocidade de cada motor DC é PWM no seu próprio pino: 11 para M1, 3 para M2, 6 para M3 e 5 para M4. Duas conexões de servo ficam nos pinos 10 (SER1) e 9 (SERVO_2).

Os motores puxam mais corrente do que o USB da placa consegue dar, então eles recebem a sua própria alimentação no borne **EXT_PWR**. Sem nada em EXT_PWR, os motores não giram. Em C você usa a biblioteca `AFMotor`: `AF_DCMotor motor(1);`, depois `motor.setSpeed(200);` e `motor.run(FORWARD);`.
