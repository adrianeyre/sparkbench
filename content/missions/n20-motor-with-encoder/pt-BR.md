## title

Contar as voltas de um motor

## summary

Um TB6612FNG faz funcionar um pequeno motor com redução N20. O encoder dele envia pulsos, então a placa consegue contar voltas e saber a velocidade.

## complete

O N20 gira e a placa conta os pulsos do encoder. Três pulsos fazem uma volta do motor, e 300 fazem uma volta do eixo, por causa da caixa de redução de 100 para 1. A placa transforma a contagem em rpm. Contar voltas é como um robô sabe a distância que percorreu.

## step:add-driver

Adicione um **driver TB6612FNG**. Os pinos AIN1, AIN2, PWMA e STBY dele vão aos pinos 7, 8, 5 e 9 da placa. O pino VM vai perto do fio vermelho, o VCC ao 5V da placa e os pinos GND perto do fio preto.

## step:add-motor

Adicione um **motor com redução N20 e encoder**. Os dois pinos do motor vão ao AO1 e AO2 do driver. O pino C1 do encoder vai ao pino 2 da placa. O GND vai perto do fio preto e a alimentação do encoder ao 5V da placa. Pressione **Executar**: o motor gira e o Monitor Serial mostra as rpm dele.

## hint:needs-driver

Arraste um **driver TB6612FNG** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:ain1-not-on-pin

O AIN1 do driver precisa dividir coluna com o pino 7 da placa.

## hint:pwma-not-on-pin

O PWMA do driver precisa dividir coluna com o pino 5 da placa.

## hint:stby-not-on-pin

O STBY do driver precisa dividir coluna com o pino 9 da placa.

## hint:vm-not-to-plus

O VM do driver precisa dividir coluna com o fio vermelho.

## hint:gnd-not-to-minus

O GND do driver precisa dividir coluna com o fio preto.

## hint:needs-motor

Arraste um **motor com redução N20 e encoder** da gaveta **Peças**.

## hint:motor-not-on-ao1

O M1 do motor precisa dividir coluna com o AO1 do driver.

## hint:encoder-not-on-pin

O C1 do encoder precisa dividir coluna com o pino 2 da placa.

## hint:motor-current

O motor ainda não está recebendo a corrente certa.

## hint:motor-still

O motor não está girando. Confira se o STBY está ligado: o driver dorme até o STBY ficar em nível alto.

## deeper:standby-pin

O TB6612FNG tem um pino de standby. Mantido em nível baixo, ele desliga os dois motores para economizar energia. O Programa levanta o STBY para acordar o driver, então um fio de STBY faltando para o motor.

## deeper:why-an-encoder

Um motor sem encoder funciona, mas ninguém sabe quanto ele girou. O encoder faz um pulso a cada parte de uma volta. Conte os pulsos e você sabe as voltas. Dois canais de encoder também dizem para que lado ele girou.
