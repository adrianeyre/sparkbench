<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **tela TFT** mostra cores completas. Esta tem 1,3 polegada, é quadrada, com 240 por 240 pixels num painel IPS, então fica nítida de qualquer ângulo.

Ela conversa por SPI em SCL (o relógio) e SDA (os dados). DC diz se é comando ou dado, e RES a reinicia. Este módulo **não tem pino CS**, então ele está sempre escutando: não consegue dividir os seus fios SPI com outro dispositivo. BLK desliga a luz de fundo quando puxado para BAIXO; se ficar solto, ela fica acesa.

Cada pixel é uma cor RGB565 de 16 bits. Painéis IPS precisam do comando "invert" para mostrar as cores certas, e a biblioteca o envia para você.

É usada para medidores brilhantes, telas de relógio e imagens.
