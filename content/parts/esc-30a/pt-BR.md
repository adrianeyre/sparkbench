<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **ESC** (controlador eletrônico de velocidade) aciona um motor brushless a partir de uma bateria.

Ele recebe pulsos de servo, então use a biblioteca Servo. Um pulso de 1 ms é parado, e 2 ms é velocidade máxima.

Quando é ligado, ele toca três notas subindo. Depois espera um pulso de parada antes de girar. Isso se chama armar. Se ele vir velocidade máxima primeiro, apita e fica desligado.

O fio 5V dele é um BEC: uma alimentação de 5 V que pode alimentar sua placa.
