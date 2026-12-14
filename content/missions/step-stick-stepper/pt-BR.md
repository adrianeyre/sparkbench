## title

Girar um NEMA 17 passo a passo

## summary

Um driver step-stick transforma dois sinais simples, STEP e DIR, nas correntes de bobina que um motor de passo NEMA 17 precisa.

## complete

Seu NEMA 17 gira duas voltas para um lado e duas de volta, acelerando e desacelerando. Cada pulso em STEP é um passo. DIR diz para que lado. Drivers A4988 e DRV8825 são chamados de step-sticks, e fazem o mesmo trabalho. A placa nunca precisa chavear sozinha a grande corrente da bobina.

## step:add-driver

Adicione um **driver step-stick**. Um **A4988** é um bom começo; um **DRV8825** também serviria. Os pinos STEP e DIR dele vão aos pinos 3 e 4 da placa. O pino VMOT fica perto do fio vermelho e o pino GND perto do fio preto. Em um A4988, ligue RST e SLP, e coloque VDD perto do 5 V da placa.

## step:add-motor

Adicione um **Motor de passo NEMA 17**. Os quatro fios dele vão aos pinos de bobina do driver: 1A e 1B para a primeira bobina, 2A e 2B para a segunda. Pressione **Executar**: o motor gira duas voltas e depois duas de volta.

## hint:needs-driver

Arraste um **driver step-stick**, como um A4988, da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:step-not-on-pin

O STEP do driver precisa dividir coluna com o pino 3 da placa.

## hint:dir-not-on-pin

O DIR do driver precisa dividir coluna com o pino 4 da placa.

## hint:vmot-not-to-plus

O VMOT do driver precisa dividir coluna com o fio vermelho.

## hint:gnd-not-to-minus

O GND do driver precisa dividir coluna com o fio preto.

## hint:needs-motor

Arraste um **Motor de passo NEMA 17** da gaveta **Peças**.

## hint:motor-current

O motor ainda não está recebendo a corrente certa.

## hint:motor-still

Nenhuma corrente chega às bobinas do motor. Confira se os fios dele chegam a 1A, 1B, 2A e 2B, e se o driver tem alimentação.

## hint:program-silent

O Programa não terminou seus movimentos. Se o motor está parado, o driver pode estar sem alimentação em VDD, ou RST e SLP podem não estar ligados.

## deeper:microsteps

Um NEMA 17 precisa de 200 passos inteiros para uma volta. O driver também pode dividir cada passo em metades, quartos e menores. Os pinos MS escolhem isso. Passos menores deixam o motor mais suave e silencioso.

## deeper:current-limit

Um step-stick mantém a corrente da bobina no **limite de corrente** que você define, para que as bobinas não queimem. A alimentação do próprio motor, de 12 V, é bem mais do que as bobinas precisam. O driver a picota em pulsos que dão justamente a corrente certa.
