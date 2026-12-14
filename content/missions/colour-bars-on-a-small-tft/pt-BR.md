## title

Barras de cor em um TFT pequeno

## summary

O TFT de 1,8 polegada mostra cores. Ligue-o e desenhe três barras: vermelha, verde e azul.

## complete

Três barras de cor. Cada ponto recebe 16 bits: cinco para o vermelho, seis para o verde e cinco para o azul. Qualquer TFT pequeno com essa fiação faz o mesmo trabalho, e só a biblioteca do Programa muda.

## step:add-power

A placa tem um Programa em **C** que desenha as barras. Selecione a placa para lê-lo.

Adicione o **TFT de 1,8"**. Qualquer TFT da gaveta **Peças** compartilha esses pinos, mas use este. Ligue **GND** a **GND**. Ligue **VCC** e **LED** (a luz de fundo) a **5V**. Depois os cinco fios de sinal. **SCK** vai para **D13** e **MOSI** para **D11**. **CS** vai para **D10**, **DC** para **D9** e **RESET** para **D8**.

## step:run-it

Pressione **Executar**. Três barras de cor aparecem: vermelha, verde e azul.

## tip:run-it

Pressione **Executar** e veja o TFT.

## hint:needs-tft

Arraste um **TFT de 1,8"** da gaveta **Peças**.

## hint:tft-not-powered

O TFT precisa de **GND** em **GND**, e **VCC** e **LED** ambos em **5V**.

## hint:tft-not-wired

Confira os cinco fios de sinal: **SCK** em **D13**, **MOSI** em **D11**, **CS** em **D10**, **DC** em **D9** e **RESET** em **D8**.

## hint:tft-blank

A tela ainda não mostra barras. Confira se **SCK** e **MOSI** não estão trocados e então pressione **Executar**.

## deeper:rgb565

Um ponto de cor tem 16 bits: 5 para o vermelho, 6 para o verde e 5 para o azul. O verde ganha o bit extra porque nossos olhos distinguem melhor os verdes. Isso dá 65.536 cores.
