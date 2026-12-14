<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **nRF24L01** é um pequeno rádio de 2,4 GHz. Ele envia mensagens curtas, de até 32 bytes cada, a outros módulos nRF24L01 pela sala. Uma placa o configura e passa mensagens a ele por SPI (CE, CSN, SCK, MOSI e MISO). Seu pino IRQ vai a LOW quando uma mensagem chega ou um envio termina.

Dois rádios só se ouvem quando concordam em tudo: o mesmo canal (0 a 125), a mesma taxa de dados (250 kbps, 1 Mbps ou 2 Mbps), o mesmo tamanho de carga e um endereço de cinco bytes no qual o emissor escreve e o receptor tem um pipe de leitura aberto. O receptor precisa estar ouvindo. Quando uma mensagem chega, o receptor devolve uma confirmação, e o emissor fica sabendo que ela chegou.

Funciona só com 3,3 V: 5 V o danifica, embora seus pinos de sinal aceitem os níveis de uma placa de 5 V. Enviar consome rajadas curtas de corrente, então coloque um capacitor de 10 µF entre VCC e GND bem junto do módulo. Sem ele, o rádio reinicia ou perde mensagens. Seu conector 2×4 não encaixa numa protoboard, então ele fica na Bancada e você liga fios nos pinos dele.
