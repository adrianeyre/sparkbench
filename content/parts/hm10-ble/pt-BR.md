<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **HM-10** é um módulo serial Bluetooth Low Energy (BLE, ou Bluetooth 4.0). Como o HC-05, ele passa a porta serial de uma placa a 9600 baud para um celular, ou para outro HM-10, mas usa o tipo mais novo de Bluetooth de baixo consumo, com o qual os celulares conversam por meio de aplicativos e que gasta muito menos energia.

Como o BLE é um tipo diferente de rádio, um HM-10 não consegue se conectar a um HC-05 ou a um HC-06. Ele tem seis Pinos: STATE (ALTO enquanto conectado), VCC, GND, TXD, RXD e BRK. Puxar BRK para BAIXO derruba o link. VCC aceita de 3,6 a 6 V e RXD e TXD são de 3,3 V, então o TX de uma placa de 5 V precisa de um divisor.

Ele responde a comandos AT enquanto nada está conectado: `AT+NAME?` dá OK+NAME: e o seu nome, e `AT+ROLE1` o transforma num central (mestre) que se conecta a outro HM-10 com o mesmo nome. Serve para aplicativos de celular e projetos com bateria.
