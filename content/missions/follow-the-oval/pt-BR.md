<!-- Mission 117. Words only: the circuit and checks are in follow-the-oval.json. -->

## title

Siga o oval

## summary

Ligue os sensores esquerdo e direito da barra à placa, e o robô dá a volta inteira num oval de fita preta.

## complete

Seu robô deu uma volta inteira no oval sem perder a linha. Nas retas, o sensor do meio via a fita. Nas curvas, a fita escorregava para baixo de um sensor do lado, e o robô virava para aquele lado.

## step:join-sides

O Programa ainda não consegue ver os sensores dos dois lados do meio. Adicione dois fios: um do **D2** da barra ao pino 3 da placa, e um do **D4** ao pino 11.

## step:lap

Abra a **Arena** e aperte **Executar**. O robô deve dar a volta inteira no oval e voltar para onde começou, com os sensores em cima da linha o tempo todo.

## tip:lap

Escolha **Arena** acima da Bancada e depois aperte **Executar**. Se você executar na Bancada, o robô fica levantado num suporte e não consegue andar. Se isso acontecer, aperte **Redefinir** e execute de novo na Arena.

## hint:left-missing

Ligue o D2 da barra ao pino 3 da placa, onde a dica fantasma mostra.

## hint:right-missing

Ligue o D4 da barra ao pino 11 da placa, onde a dica fantasma mostra.

## hint:lost-the-line

O robô saiu da linha numa curva. Ele só consegue virar quando um sensor do lado diz à placa onde está a linha. Confira os dois fios.

## hint:no-lap

O robô ainda não voltou para o ponto de partida. Deixe ele rodando na Arena e confira se ele segue as curvas.

## deeper:bang-bang

Este Programa só para uma roda ou faz as duas andarem. Ele nunca vira com suavidade. Isso se chama controle **liga-desliga**, como um aquecedor que está ligado ou desligado. Funciona, mas o robô balança. Seguidores de linha melhores usam as saídas analógicas para virar mais quando a linha está mais longe do meio.
