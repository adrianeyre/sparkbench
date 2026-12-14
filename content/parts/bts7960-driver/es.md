<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una placa **BTS7960** es un gran puente H para un motor de corriente continua grande. Aguanta hasta 43 A y 27 V, así que lleva un disipador.

Pon R_EN y L_EN en alto para encenderla. Manda PWM a RPWM para mover el motor en un sentido, con LPWM en bajo. Manda PWM a LPWM para moverlo en el otro sentido.

VCC es la alimentación lógica de 5 V que viene de la placa. B+ y B− reciben la batería del motor. M+ y M− van al motor.

Sin 5 V en VCC, la placa no hace nada de nada.
