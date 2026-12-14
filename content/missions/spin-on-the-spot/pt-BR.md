<!-- Mission 113. Words only: the circuit and checks are in spin-on-the-spot.json. -->

## title

Gire no lugar

## summary

Gire uma roda para a frente e a outra para trás, e o robô gira bem onde está.

## complete

Seu robô girou no lugar. As rodas giraram na mesma velocidade, mas em sentidos opostos, então o meio dele ficou parado. É assim que um robô com duas rodas motorizadas vira sem sair do lugar.

## step:join-enables

O driver de motor só funciona quando os pinos de **enable** estão em HIGH. A placa coloca os pinos 5 e 6 dela em HIGH. Coloque dois fios: um do pino 5 da placa até o pino 1 do driver, e outro do pino 6 até o pino 9 do driver.

## step:spin

Abra a **Arena** e aperte **Executar**. A roda esquerda gira para trás e a direita para a frente. Veja o robô dar pelo menos uma volta inteira, sem sair andando.

## tip:spin

Escolha **Arena** acima da Bancada e depois aperte **Executar**. Se você executar na Bancada, o robô fica levantado num suporte e não consegue andar. Se isso acontecer, aperte **Redefinir** e execute de novo na Arena.

## hint:left-enable-missing

Ligue o pino 5 da placa ao pino 1 do driver, onde a dica fantasma mostra.

## hint:right-enable-missing

Ligue o pino 6 da placa ao pino 9 do driver, onde a dica fantasma mostra.

## hint:not-spinning

O robô ainda não deu uma volta inteira. Confira se a execução está na Arena e se os dois fios de enable estão no lugar.

## hint:wandered-off

O robô saiu andando em vez de girar onde está. As duas rodas precisam girar na mesma velocidade, em sentidos opostos.

## deeper:turn-radius

Quando as duas rodas vão para o mesmo lado com velocidades diferentes, o robô faz uma curva. Quanto maior a diferença, mais fechada é a curva. Quando as velocidades são iguais e opostas, a curva encolhe até virar um ponto: o meio do eixo. Isso é girar no lugar.
