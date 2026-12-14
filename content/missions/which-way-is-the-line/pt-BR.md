<!-- Mission 116. Words only: the circuit and checks are in which-way-is-the-line.json. -->

## title

Para que lado está a linha?

## summary

Coloque uma barra de sensores de linha embaixo do robô. Ela vê de que lado está a linha preta, e o robô vira na direção dela.

## complete

Seu robô achou a linha e seguiu por ela até o fim. No começo, só o sensor à esquerda do meio via a fita. O Programa parou a roda esquerda, então o robô virou para a esquerda e entrou na linha.

## step:add-array

Adicione a **barra de sensores de linha de 5 canais**. Os cinco sensores dela ficam em fila embaixo da frente do robô. Cada saída vai para HIGH em cima de uma linha preta. Os fios dela até a placa já estão lá.

## step:find-the-line

Abra a **Arena** e aperte **Executar**. O robô começa logo à direita da linha. Ele deve virar para a esquerda, entrar na linha e seguir por ela até a zona de meta no fim.

## tip:find-the-line

Escolha **Arena** acima da Bancada e depois aperte **Executar**. Se você executar na Bancada, o robô fica levantado num suporte e não consegue andar. Se isso acontecer, aperte **Redefinir** e execute de novo na Arena.

## hint:needs-array

Pegue a barra de sensores de linha de 5 canais na gaveta de peças.

## hint:array-unpowered

O VCC da barra precisa se ligar ao 5V da placa. Coloque a barra onde a dica fantasma mostra.

## hint:left-not-on-board

A saída D2 da barra precisa se ligar ao pino 3 da placa. Coloque a barra onde a dica fantasma mostra.

## hint:middle-not-on-board

A saída D3 da barra precisa se ligar ao pino 10 da placa. Coloque a barra onde a dica fantasma mostra.

## hint:right-not-on-board

A saída D4 da barra precisa se ligar ao pino 11 da placa. Coloque a barra onde a dica fantasma mostra.

## hint:missed-the-end

O robô não chegou ao fim da linha. Confira se a execução está na Arena.

## hint:lost-the-line

O robô saiu da linha. Confira os fios da barra: o sensor esquerdo precisa ir ao pino 3 e o direito ao pino 11.

## deeper:infrared-reflection

Cada sensor tem um LED infravermelho e um sensor de luz lado a lado. A fita branca e um piso claro devolvem quase toda a luz. A fita preta absorve a luz. Um comparador na barra transforma cada leitura em HIGH (escuro) ou LOW (claro). O botão **Sensibilidade** define onde ele muda.
