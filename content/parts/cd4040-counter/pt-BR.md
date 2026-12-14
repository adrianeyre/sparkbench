<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **CD4040** é um contador binário de 12 estágios. Ele conta cada vez que CLK vai de nível alto para baixo.

Q1 muda a cada contagem, Q2 a cada duas, Q3 a cada quatro, e assim por diante até Q12. Leia Q1 a Q12 como um número binário e você tem a contagem, até 4095.

Cada saída tem metade da velocidade da anterior, então ele também pode deixar um clock mais lento: Q4 é o clock ÷ 16.

Nível alto em RST o leva de volta a 0. É um chip CMOS que funciona de 3 V a 15 V. Ligue as entradas que não usar ao −.
