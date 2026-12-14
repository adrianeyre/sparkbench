<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **controlador de motores doble TB6612FNG** mueve dos pequeños motores de CC hacia delante o hacia atrás. Para cada motor, IN1 e IN2 fijan el sentido y PWM fija la velocidad; STBY debe estar en alto para que funcione.

Da hasta 1,2 A por motor desde hasta 15 V, y funciona con lógica de 3,3 V o 5 V. Pierde mucha menos tensión que un L298N, así que los motores reciben casi toda la alimentación.

Se usa a menudo en robots pequeños.
