## title

Uma bola no OLED SPI

## summary

Este OLED tem sete pinos, não quatro. Ligue-o aos pinos SPI da placa e faça uma bola rolar pela tela.

## complete

A bola rola. O SPI usa um fio de clock e um fio de dados, mais três: um para escolher a tela, um para dizer “isto é um comando ou um ponto” e um para reiniciá-la. É mais rápido que o I2C, mas precisa de mais fios.

## step:add-power

A placa tem um programa em **C** que faz uma bola rolar. Selecione a placa para lê-lo.

Adicione a **Tela OLED (SPI, 7 pinos)**. Ligue **GND** em **GND** e **VCC** em **5V**. Depois os cinco fios de sinal. **SCK** (o clock) vai em **D13** e **MOSI** (os dados) em **D11**. **CS** vai em **D10**, **DC** em **D9** e **RES** em **D8**.

## step:run-it

Pressione **Executar**. A bola rola pela tela.

## tip:run-it

Pressione **Executar** e observe o OLED.

## hint:needs-oled

Arraste uma **Tela OLED (SPI, 7 pinos)** da gaveta **Peças**.

## hint:oled-not-powered

O OLED precisa de **GND** em **GND** e **VCC** em **5V**.

## hint:oled-not-wired

Confira os cinco fios de sinal: **SCK** em **D13**, **MOSI** em **D11**, **CS** em **D10**, **DC** em **D9** e **RES** em **D8**.

## hint:oled-blank

A tela ainda não mostra nada. Confira se **SCK** e **MOSI** não estão trocados e pressione **Executar**.

## deeper:spi

No SPI, a placa, o mestre, manda bits por MOSI, e um pulso em SCK diz “leia um agora”. A seleção de chip, CS, vai a nível baixo para acordar só esta tela, então várias peças podem dividir SCK e MOSI.
