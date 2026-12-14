<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **módulo TEA5767** é um **rádio FM** que uma placa sintoniza por **I2C**, no endereço **0x60**. Para sintonizar, o Programa grava **5 bytes** com a frequência (como um número PLL) e ajustes como mudo e mono; não há registradores para apontar. Lendo 5 bytes de volta, ele fica sabendo se está sintonizado, o **nível do sinal** (0–15) e se a estação está em **estéreo**.

Aqui ele ouve algumas estações de faz de conta na faixa de FM, 87,5–108 MHz. Sintonize perto de uma e o nível sobe de repente; entre as estações só há um ruído fraco. Uma busca encontra sozinha a próxima estação.

Ele funciona com **3,3 V ou 5 V**, com o amplificador de fone de ouvido e a entrada de antena na placa. Serve para rádios de mesa e receptores com tela e botões para sintonizar.
