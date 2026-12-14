<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **MCP4131** é um potenciômetro digital. Ele tem uma trilha de resistor de P0A até P0B e um cursor, P0W, que desliza por ela, igualzinho a um botão giratório. Uma placa move o cursor por SPI em vez de uma mão. Há 129 posições: 0 coloca o cursor em P0B e 128 em P0A, e ele começa no meio. A trilha inteira tem 5 kΩ, 10 kΩ, 50 kΩ ou 100 kΩ, escolhido pela configuração de Resistência da peça.

É um chip de 8 pinos. CS, SCK e SDI/SDO são os seus pinos SPI, e VSS e VDD o alimentam de 1,8 V a 5,5 V. Para posicionar o cursor, puxe CS para BAIXO e envie dois bytes: 0x00 e depois a posição. Um único byte 0x04 o move um passo para cima, e 0x08 um passo para baixo. As pontas da trilha precisam ficar entre VSS e VDD.

Use onde um programa deve girar o botão: um controle de volume, o contraste de uma tela ou o ganho de um amplificador.
