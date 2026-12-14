## title

Letras em um display de segmentos

## summary

Sete segmentos só conseguem desenhar poucas letras. Um display de 14 segmentos consegue soletrar palavras de verdade. Faça ele dizer COOL.

## complete

O display soletra COOL. Quatorze segmentos por caractere bastam para o alfabeto inteiro, e um chip pequeno atrás, o HT16K33, recebe as letras por I2C.

## step:add-display

A placa tem um Programa em **C** que escreve quatro letras. Selecione a placa para lê-lo.

Coloque o **display de 14 segmentos**. Ligue **GND** a **GND**, **VCC** a **5V**, **SDA** a **A4** e **SCL** a **A5**.

## step:run-it

Aperte **Executar**. O display soletra **COOL**. Mude uma letra no Programa e execute de novo.

## tip:run-it

Aperte **Executar** e leia o display.

## hint:needs-display

Arraste um **display de 14 segmentos** da gaveta **Peças**.

## hint:display-not-wired

O display precisa de quatro fios: **GND** em **GND**, **VCC** em **5V**, **SDA** em **A4** e **SCL** em **A5**.

## hint:display-dark

O display está escuro. Confira se **SDA** e **SCL** não estão trocados. O Programa procura por ele no endereço 0x70, então deixe o Ajuste **Endereço** em paz.

## deeper:address

No I2C cada peça tem um endereço, como o número de uma casa. Este display começa em 0x70, e seus pads de solda podem movê-lo até 0x77. O Programa precisa pedir o número certo, senão ninguém responde.
