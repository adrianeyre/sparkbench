<!-- Mission 112. Words only: the circuit and checks are in drive-forward.json. -->

## title

Ande para a frente

## summary

Coloque o driver de motor em um robô e veja ele andar até uma zona de meta na Arena.

## complete

Seu robô andou para a frente até a zona de meta. As duas rodas giraram para a frente na mesma velocidade, então ele foi em linha reta. No caminho, a cabeça dele olhou para a esquerda e para a direita.

## step:add-driver

O robô precisa de um **driver de motor** entre a placa e os motores. Um pino da placa não consegue dar corrente suficiente para um motor, mas o driver consegue. Coloque o chip do driver de motor no meio da protoboard. Os fios dele já estão lá.

## step:drive

Abra a **Arena** e aperte **Executar**. O robô anda para a frente por dois segundos. Ele deve parar na zona de meta verde e olhar para a esquerda e para a direita no caminho.

## tip:drive

Escolha **Arena** acima da Bancada e depois aperte **Executar**. Se você executar na Bancada, o robô fica levantado num suporte e não consegue andar. Se isso acontecer, aperte **Redefinir** e execute de novo na Arena.

## hint:needs-driver

Pegue o chip do driver de motor na gaveta de peças.

## hint:left-motor-not-on-driver

O fio do motor esquerdo precisa chegar ao pino 3 do driver. Coloque o chip onde a dica fantasma mostra.

## hint:right-motor-not-on-driver

O fio do motor direito precisa chegar ao pino 11 do driver. Coloque o chip onde a dica fantasma mostra.

## hint:driver-not-on-board

O pino 2 do driver precisa se ligar ao pino 4 da placa. Coloque o chip onde a dica fantasma mostra.

## hint:missed-goal

O robô não chegou à zona de meta. Confira se a execução começou na Arena e se as duas rodas giram para a frente.

## hint:head-still

A cabeça não virou. Confira o fio do pino 9 da placa até o servo.

## deeper:h-bridge

Dentro do driver de motor há duas **pontes H**, uma para cada motor. Uma ponte H tem quatro chaves em volta do motor. Feche um par e a corrente passa para um lado, então o motor gira para a frente. Feche o outro par e ela passa para o outro lado, então o motor gira para trás. A placa só escolhe qual par fica fechado. Quem dá a corrente é a bateria.
