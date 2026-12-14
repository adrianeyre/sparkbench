## title

Defeitos em chips comparadores

## summary

Cada comparador deveria puxar a saída para nível baixo e acender o LED. Descubra o que o impede.

## question:lm2903-unpowered

O LED continua apagado. Qual fio está no lugar errado?

## hint:lm2903-unpowered

Um chip precisa de energia no pino de alimentação. Siga-o até o trilho +.

## explain:lm2903-unpowered

O fio para o pino de alimentação do LM2903 está uma coluna ao lado. Sem energia, ele não consegue puxar a saída para nível baixo.

## question:lm2903-led-backwards

O LM2903 puxa para nível baixo, mas o LED continua apagado. O que está errado?

## hint:lm2903-led-backwards

Para que lado o LED deveria ficar voltado, entre + e a saída?

## explain:lm2903-led-backwards

O LED está ao contrário, então bloqueia a corrente para a saída.

## question:lm2901-reference

O LED continua apagado. Qual resistor tem o valor errado?

## hint:lm2901-reference

A entrada + precisa ficar abaixo da entrada −. Qual resistor define a entrada +?

## explain:lm2901-reference

O resistor de baixo na entrada + é de 47 kΩ, não de 4,7 kΩ. Isso eleva a entrada + acima da entrada −, então a saída do LM2901 continua desligada.

## question:lm2901-unpowered

O LED continua apagado. Qual fio está no lugar errado?

## hint:lm2901-unpowered

O pino 3 do chip é a alimentação dele.

## explain:lm2901-unpowered

O fio para o pino 3 está uma coluna ao lado, então o LM2901 não tem energia.
