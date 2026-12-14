<!-- Mission 111. Words only: the circuit and checks are in pi-and-mega-robot.json. -->

## title

Um robô com Pi e Mega: cérebro e músculo

## summary

Deixe um computador estilo Pi decidir e uma placa estilo Mega agir: comandos seriais do Pi fazem dois motores girarem.

## complete

O cérebro pensa e o músculo se mexe. Muitos robôs dividem o trabalho assim: um computador decide, e uma placa microcontroladora controla os motores.

## step:add-driver

Duas placas esperam na Bancada. O **computador estilo Pi** é o cérebro: o Programa em Python dele manda a letra F (forward, para a frente) e depois S (stop, parar). A **placa estilo Mega** é o músculo: o Programa dela transforma cada letra em movimentos dos motores. Selecione cada um para ler o Programa.

Motores precisam de mais corrente do que um pino da placa consegue dar. Então adicione um **driver de motores estilo L298N** e uma **bateria** para os motores. Ligue o **+** da bateria ao **12V** do driver, o **−** dela ao **GND** do driver, e ligue esse **GND** ao **GND** do Mega.

## step:control-wires

Agora os fios de controle. Ligue o **D8** do Mega ao **IN1** do driver, o **D9** ao **IN2**, o **D10** ao **IN3** e o **D11** ao **IN4**.

## step:add-motors

Adicione dois **motores CC**, um para cada roda. Ligue o motor esquerdo ao **OUT1** e ao **OUT2** do driver, e o motor direito ao **OUT3** e ao **OUT4**.

## step:usb-link

Por último, ligue o cérebro ao músculo. Um fio do pino **USB** do Pi até o pino **USB** do Mega é uma ligação USB: ela leva os comandos e também alimenta o Mega. Aqui os dois fios se encontram numa mesma coluna da protoboard.

## step:run-it

Aperte **Executar**. O Pi liga e depois manda F: os dois motores giram. Dois segundos depois ele manda S, e eles param. Abra o **Monitor Serial** do Mega para ver cada comando chegar.

## tip:run-it

Aperte **Executar**, espere o Pi ligar e olhe os motores.

## hint:driver-not-powered

Ligue o **+** da bateria ao **12V** do driver, e o **−** da bateria ao **GND** do driver.

## hint:no-common-ground

Ligue o **GND** do driver a um pino **GND** da placa estilo Mega, para os dois concordarem sobre o 0 V.

## hint:control-not-wired

Ligue o **D8**, o **D9**, o **D10** e o **D11** do Mega ao **IN1**, ao **IN2**, ao **IN3** e ao **IN4** do driver, nessa ordem.

## hint:motors-not-wired

Cada motor se liga a duas saídas: o esquerdo ao **OUT1** e ao **OUT2**, o direito ao **OUT3** e ao **OUT4**. O **+** do motor vai na primeira saída de cada par.

## hint:boards-not-linked

Ligue o pino **USB** do Pi ao pino **USB** do Mega, pela mesma coluna da protoboard ou com um fio só.

## hint:no-commands

Nenhum comando chegou ao Mega ainda. Deixe rodando: o Pi leva um momento para ligar. Confira se a ligação USB une os dois pinos **USB**.

## hint:motors-still

O comando chegou, mas os motores não giraram. Confira se a bateria chega ao driver e se os fios de controle vão para IN1 até IN4.

## deeper:why-two

Um computador como o Pi é bom em decidir: ele roda Programas grandes, enxerga com uma câmera ou conversa com a internet. Mas às vezes ele para por um momento para fazer outras tarefas. Uma placa microcontroladora faz uma tarefa pequena, sempre na hora certa. Então o Pi decide, e o Mega mantém os motores andando.

## deeper:h-bridge

Cada metade do driver é uma ponte H: quatro chaves em volta de um motor. IN1 em nível alto e IN2 em nível baixo fazem o motor girar para um lado. Troque os dois e ele gira para o outro lado. Os dois em nível baixo, e ele para.
