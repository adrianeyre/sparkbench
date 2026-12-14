<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **ventoinha de PC de 4 pinos** é uma ventoinha de computador de 12 V que você pode controlar.

O fio azul é o PWM. Mande um sinal PWM para ele para definir a velocidade. Sem sinal, ela gira no máximo.

O fio verde é o tacômetro. Ele dá dois pulsos a cada volta. É de dreno aberto, então ponha um pull-up nele. Conte os pulsos para descobrir a velocidade.

Ligue o GND da ventoinha ao GND da placa.
