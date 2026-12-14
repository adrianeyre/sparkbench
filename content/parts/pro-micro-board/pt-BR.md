<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **placa estilo Pro Micro** é uma pequena placa de 5 V feita em torno do ATmega32U4. Ao contrário da maioria das placas, o chip dela tem USB embutido, então ela não precisa de um chip USB-serial.

Isso quer dizer que ela pode fingir ser um **teclado ou mouse USB**. Com as bibliotecas Keyboard e Mouse, um Programa pode digitar texto e apertar teclas no computador, ou mover e clicar o ponteiro. Veja o que ela digita no computador de mentirinha.

Sua porta Serial é o próprio USB; os pinos TXO e RXI são uma segunda porta, a Serial1. Seus dois LEDs mostram o tráfego USB; o LED RX no pino 17 acende quando o pino está em BAIXO.
