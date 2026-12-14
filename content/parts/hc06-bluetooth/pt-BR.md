<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **HC-06** é um módulo serial Bluetooth, o primo mais simples do HC-05. Ligue-o à porta serial de uma placa e o que a placa envia em TX vai por Bluetooth até um celular, e o que o celular envia chega no RX da placa, a 9600 baud.

Ele tem quatro Pinos (VCC, GND, TXD e RXD), enquanto o HC-05 tem seis: não há EN nem STATE. Ele só pode ser escravo, então espera um celular ou um HC-05 mestre se conectar a ele; ele nunca consegue começar um link sozinho. VCC aceita de 3,6 a 6 V e RXD e TXD funcionam com 3,3 V, então o TX de uma placa de 5 V passa por um divisor (1 kΩ e 2 kΩ) até RXD.

Ele responde a comandos AT sempre que nada está conectado, sem nenhum botão para apertar. Suas respostas não têm fim de linha: `AT` dá OK, e `AT+NAMEROBOT` muda o nome dele e dá OKsetname. Serve para projetos controlados pelo celular, em que a placa só espera alguém se conectar.
