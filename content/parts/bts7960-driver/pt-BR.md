<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma placa **BTS7960** é uma ponte H grande para um motor CC grande. Ela aguenta até 43 A e 27 V, por isso tem um dissipador.

Ponha R_EN e L_EN em nível alto para ligá-la. Mande PWM em RPWM para girar num sentido, com LPWM em nível baixo. Mande PWM em LPWM para girar no outro sentido.

VCC é a alimentação lógica de 5 V vinda da placa. B+ e B− recebem a bateria do motor. M+ e M− vão para o motor.

Sem 5 V em VCC, a placa não faz nada.
