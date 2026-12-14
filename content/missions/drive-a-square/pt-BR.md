<!-- Mission 114. Words only: the circuit and checks are in drive-a-square.json. -->

## title

Ande em um quadrado

## summary

Ande para a frente, gire um quarto de volta e faça isso quatro vezes: o robô desenha um quadrado.

## complete

Seu robô andou em um quadrado e terminou perto de onde começou. Cada lado foi uma reta. Cada canto foi um quarto de volta no lugar. O Programa define quanto tempo dura cada um.

## step:join-right-motor

Ainda não dá para dizer ao motor direito para que lado girar. Coloque dois fios: um do pino 8 da placa até o pino 10 do driver, e outro do pino 2 até o pino 15 do driver.

## step:square

Abra a **Arena** e aperte **Executar**. O robô anda para a frente e depois vira para a esquerda no lugar, quatro vezes seguidas. Ele deve passar pela zona de meta no canto mais distante e dar uma volta completa.

## tip:square

Escolha **Arena** acima da Bancada e depois aperte **Executar**. Se você executar na Bancada, o robô fica levantado num suporte e não consegue andar. Se isso acontecer, aperte **Redefinir** e execute de novo na Arena.

## hint:right-input-a-missing

Ligue o pino 8 da placa ao pino 10 do driver, onde a dica fantasma mostra.

## hint:right-input-b-missing

Ligue o pino 2 da placa ao pino 15 do driver, onde a dica fantasma mostra.

## hint:missed-corner

O robô não chegou ao canto mais distante. Confira se as duas rodas giram para a frente nas retas.

## hint:not-turned-round

O robô ainda não deu a volta completa. Confira se, em cada canto, a roda direita gira para a frente enquanto a esquerda gira para trás.

## deeper:dead-reckoning

O robô não sabe onde está. Ele só anda por um tempo e gira por um tempo. Isso se chama **navegação estimada**. Pequenos erros se somam em cada canto, então depois de muitos quadrados ele sai do caminho. Robôs de verdade conferem com sensores, como contadores nas rodas ou uma bússola, para não se perder.
