<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **BNO055** é um sensor de orientação absoluta. Como outros sensores de nove eixos, ele tem um acelerômetro, um giroscópio e uma bússola, mas também tem um pequeno processador que junta as leituras deles. Assim ele dá a direção, a rolagem e a arfagem na hora, em graus, sem nenhuma conta na placa.

A placa tem nove pinos: VIN, GND, SDA, SCL, RST, INT, ADR, PS0 e PS1. Seu regulador permite que funcione de 3 V a 5 V. Ele responde no endereço I2C 0x28, ou 0x29 com ADR em ALTO. Leva cerca de dois terços de segundo para ligar; segurar RST em BAIXO o reinicia.

Serve para robôs que precisam saber para que lado estão virados, estabilizadores de câmera e rastreadores de movimento. Num robô na Arena, ele lê a posição real do robô.
