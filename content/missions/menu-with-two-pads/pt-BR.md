## title

Menu com dois painéis

## summary

Uma chave de 5 direções usa um pino para cada direção. Um teclado AD coloca cinco botões em um único pino analógico.

## complete

A placa nomeou cada botão que você apertou. A chave de 5 direções precisou de cinco pinos e um fio comum. O teclado AD precisou de só um pino: cada botão cria a própria tensão, e a placa os distingue pela leitura.

## step:add-ad

Já há uma placa de **microcontrolador** com um LED amarelo. Adicione um **Teclado AD**. Ligue o pino OUT dele ao pino A0 da placa, o pino **+** ao pino 5V e o pino GND ao fio preto. Pressione **Executar**, selecione o teclado e aperte **Botão 3**.

## step:add-nav

Adicione uma **Chave de navegação de 5 direções**. Ligue o pino COM dela ao fio preto. Ligue os pinos UP, DWN, LFT, RHT e MID aos pinos 2, 3, 4, 5 e 6 da placa. Pressione **Executar**, selecione a chave e use **Empurrar para cima**.

## hint:needs-ad

Arraste um **Teclado AD** da gaveta **Peças** para a bancada.

## hint:out-not-on-a0

O pino OUT do teclado precisa se unir ao pino A0 da placa.

## hint:vcc-not-on-5v

O pino + do teclado precisa se unir ao pino 5V da placa.

## hint:ad-gnd-not-to-minus

O pino GND do teclado precisa se unir ao fio preto.

## hint:button-not-seen

A placa não viu “Button 3”. Pressione **Executar**, depois selecione o teclado e aperte **Botão 3**.

## hint:needs-nav

Arraste uma **Chave de navegação de 5 direções** da gaveta **Peças** para a bancada.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:com-not-to-minus

O pino COM da chave precisa se unir ao fio preto.

## hint:up-not-on-pin

O pino UP da chave precisa se unir ao pino 2 da placa.

## hint:mid-not-on-pin

O pino MID da chave precisa se unir ao pino 6 da placa.

## hint:up-not-seen

A placa não viu “Up”. Pressione **Executar**, depois selecione a chave e use **Empurrar para cima**.

## deeper:ladder-of-voltages

Dentro do teclado AD, uma fileira de resistores fica entre a alimentação e o pino OUT. Cada botão pega a fileira em um ponto diferente, então cada um cria a própria tensão. Um pino analógico consegue distinguir cinco botões. O preço é que dois botões apertados juntos dão uma leitura confusa.
