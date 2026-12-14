## title

Meios passos com um DRV8825

## summary

Um DRV8825 pode dar passos menores quando você liga o pino M0 em nível alto. Ligue-o a 5 V e conte as voltas.

## complete

M0 em nível alto coloca o DRV8825 no modo de meio passo: 400 passos formam uma volta. O motor fica mais suave, e o programa contou as voltas no Monitor Serial. O DRV8825 cria a própria alimentação lógica a partir dos 12 V do motor, então não precisa de fio VDD.

## step:add-driver

Adicione um **driver DRV8825**. Os pinos STEP e DIR vão aos pinos 3 e 4 da placa. O pino VMOT vai junto ao fio vermelho e o pino GND junto ao fio preto. Os quatro pinos da bobina vão ao NEMA 17.

## step:join-m0

Adicione um Fio do pino **M0** do driver ao pino **5V** da placa. Pressione **Executar**: o Monitor Serial conta as voltas, e o motor dá meios passos.

## hint:needs-driver

Arraste um **driver DRV8825** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:step-not-on-pin

O STEP do driver precisa estar na mesma coluna que o pino 3 da placa.

## hint:dir-not-on-pin

O DIR do driver precisa estar na mesma coluna que o pino 4 da placa.

## hint:vmot-not-to-plus

O VMOT do driver precisa estar na mesma coluna que o fio vermelho.

## hint:gnd-not-to-minus

O GND do driver precisa estar na mesma coluna que o fio preto.

## hint:m0-not-high

O M0 do driver precisa estar ligado por um Fio ao pino 5V da placa.

## hint:motor-current

O motor ainda não recebe a corrente certa.

## hint:motor-still

Nenhuma corrente chega ao motor. Confira se os quatro pinos da bobina chegam ao NEMA 17.

## hint:no-turns

A contagem de voltas ainda não chegou a 1. Deixe rodar um pouco mais.

## deeper:m-pins

Os três pinos M0, M1 e M2 escolhem o tamanho do passo. Todos em nível baixo são passos inteiros. M0 em nível alto são meios passos. Mais pinos em nível alto dão passos de um quarto, um oitavo, um dezesseis avos e um trinta e dois avos. Cada divisão pela metade dá o dobro de passos para uma volta.
