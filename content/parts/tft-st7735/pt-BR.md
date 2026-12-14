<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **tela TFT** mostra cores completas. Esta tem 1,8 polegada, com 128 por 160 pixels.

Fala por SPI. CS a escolhe, A0 (também chamado DC) diz se é comando ou dado, e RESET a reinicia. O pino LED acende a luz de fundo; sem ele a tela fica escura.

Cada pixel é uma cor de 16 bits chamada RGB565: 5 bits de vermelho, 6 de verde e 5 de azul. Alguns painéis trocam vermelho e azul, e por isso a biblioteca pergunta qual cor de aba sua tela tem.

É usada para ícones coloridos, medidores e pequenas imagens.
