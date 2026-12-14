## title

Uma moldura no OLED grande

## summary

O OLED de 1,3 polegada parece os pequenos, mas tem um chip diferente por dentro. Ligue-o e desenhe uma moldura, um círculo e um rótulo.

## complete

A imagem fica no meio. A tela tem um chip SH1106, então o Programa usa a biblioteca SH1106. A biblioteca mais antiga desenharia a mesma imagem um pouco deslocada para um lado.

## step:add-oled

A placa tem um Programa em **C** que desenha uma moldura e um círculo. Selecione a placa para lê-lo.

Adicione a **Tela OLED de 1,3" (SH1106)**. Ligue **GND** ao **GND**, **VCC** ao **5V**, **SDA** ao **A4** e **SCL** ao **A5**.

## step:run-it

Pressione **Executar**. A moldura cabe na tela, com o círculo e a palavra **SH1106** no meio.

## tip:run-it

Pressione **Executar** e observe o OLED.

## hint:needs-oled

Arraste uma **Tela OLED de 1,3" (SH1106)** da gaveta **Peças**.

## hint:oled-not-wired

O OLED precisa de quatro fios: **GND** em **GND**, **VCC** em **5V**, **SDA** em **A4** e **SCL** em **A5**.

## hint:oled-blank

A tela ainda não mostra o rótulo. Confira se **SDA** e **SCL** não estão trocados e depois pressione **Executar**.

## deeper:chips

O chip SSD1306 tem 128 colunas de memória. O SH1106 tem 132, e a tela mostra as 128 do meio. Um Programa para o chip errado começa duas colunas cedo demais, então a imagem se desloca. É por isso que o Programa nomeia o seu chip.
