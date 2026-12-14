## title

Enviando sinais

## summary

Uma placa envia uma mensagem em lampejos de luz infravermelha, e outra a lê.

## overview

Um controle remoto de TV não tem fio até a TV. Ele envia a mensagem como lampejos de **luz infravermelha**. Você não consegue vê-la, mas a TV consegue.

Os lampejos não são aleatórios. Eles formam um padrão de pausas curtas e longas. É um código. O emissor faz o código, e o receptor o lê de volta. Os dois precisam concordar sobre o código. Controles remotos costumam usar um chamado **NEC**.

O receptor é uma peça pequena com um sensor e um chip em um só. Ele ignora a luz constante e escuta o padrão. Ele envia o resultado limpo a um pino de uma placa.

## components

- **Bateria**: 9 V, para as duas placas.
- **Placa emissora**: um microcontrolador com um Programa. Ela envia as teclas 1, 2 e 3, uma por segundo.
- **Resistor**: 220 Ω, para manter o LED infravermelho seguro.
- **LED infravermelho**: envia os lampejos.
- **Receptor IR**: lê os lampejos.
- **Placa receptora**: um segundo microcontrolador. O Programa dela lê cada mensagem e inverte o LED.
- **LED e resistor**: amarelo, com 330 Ω.

## circuit

Pressione **Executar** e abra o **Monitor Serial** da placa receptora. Uma vez por segundo ele mostra uma tecla nova: 12, 24 e 94.

Toda vez, o LED amarelo inverte. Nenhum Fio liga os sinais das duas placas. A mensagem atravessa o vão como luz.

Selecione cada placa para ler o Programa dela. Vire o LED infravermelho ao contrário e nada passa.

## maths

O LED infravermelho tem cerca de 1,2 V sobre ele. O resistor fica com o resto do pino de 5 V:

$$ I = (5 − 1.2) / 220 ≈ 17 mA $$

O código é enviado a cerca de 38 000 lampejos por segundo. Essa é a **portadora**. O receptor escuta só essa taxa. Assim, uma lâmpada ou o sol não o enganam.

Uma mensagem NEC tem 32 bits. Cada bit leva cerca de 1,1 a 2,2 ms. Então uma mensagem dura cerca de {{ 32 * 0.00169 : s }}.

## deeper:other-ways

A luz é só uma forma de enviar um sinal. Duas placas também podem conversar por fios. Isso é **serial**, com um fio para cada direção. O rádio faz isso sem fios e sem linha de visão. Todos fazem o mesmo trabalho. Um emissor transforma uma mensagem em um padrão, e um receptor transforma o padrão de volta em mensagem.
