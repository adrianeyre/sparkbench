## title

Drivers e motores com defeito

## summary

Cada circuito deveria funcionar, mas uma coisa está errada. Encontre-a.

## question:kicker-flyback

Um transistor deveria acionar este solenoide de 5 V quando liga, mas o circuito entra em curto. O que está errado?

## hint:kicker-flyback

Olhe o diodo sobre o solenoide. Para que lado deveria ficar a listra dele?

## explain:kicker-flyback

O diodo está ao contrário. A listra dele precisa ficar voltada para +, para que conduza só quando a bobina dá o coice de volta. Virado, ele liga + ao transistor e coloca a alimentação em curto.

## question:sn754410-enable

Este SN754410 deveria girar o motor, mas o motor fica parado. A chave está ligada. O que está errado?

## hint:sn754410-enable

Uma ponte precisa que o pino de habilitação esteja em nível alto antes de acionar o motor.

## explain:sn754410-enable

O pino 1, o de habilitação, não está ligado a +. Com a habilitação em nível baixo, as saídas do chip ficam desligadas, não importa o que as entradas digam.

## question:tb6612-standby

Este TB6612FNG deveria girar o motor, mas o motor fica parado. O que está errado?

## hint:tb6612-standby

O TB6612FNG tem um pino que liga ou desliga o chip inteiro.

## explain:tb6612-standby

STBY, o pino de espera, não está ligado a +. O chip continua dormindo até STBY ir a nível alto, então o motor não recebe nada.

## question:l298n-ground

Este módulo L298N deveria girar o motor, mas nada acontece. O que está errado?

## hint:l298n-ground

Um módulo driver precisa de um caminho de volta para o lado − da alimentação.

## explain:l298n-ground

O pino GND do módulo não está ligado ao trilho −. Sem terra, nenhuma corrente passa pelo módulo, então o motor não gira.

## question:uln2803-ground

Um ULN2803 deveria acender o LED e puxar o solenoide, mas os dois ficam desligados. O que está errado?

## hint:uln2803-ground

O chip puxa as saídas para baixo. Para onde vai essa corrente?

## explain:uln2803-ground

O pino 9, o terra do chip, não está ligado a −. Todas as chaves de saída terminam nesse pino, então nada consegue drenar corrente.

## question:uln2003-led-backwards

Um array ULN2003 deveria acender este LED vermelho, mas o LED fica apagado. O que está errado?

## hint:uln2003-led-backwards

Olhe as pernas do LED. Em que sentido a corrente passa por ele?

## explain:uln2003-led-backwards

O LED está ao contrário. A perna longa dele (o ânodo) precisa ficar voltada para o lado + e a curta para a saída do chip.
