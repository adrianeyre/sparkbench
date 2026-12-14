<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **MPU9250** é um sensor de movimento de nove eixos: um acelerômetro de três eixos (inclinação e chacoalhão), um giroscópio de três eixos (o quão rápido ele gira) e uma bússola de três eixos (um AK8963 dentro do mesmo encapsulamento), tudo num só chip.

A placa GY-9250 tem dez pinos: VCC, GND, SCL, SDA, EDA, ECL, AD0, INT, NCS e FSYNC. Seu regulador permite que funcione de 3 V a 5 V. Ele responde no endereço I2C 0x68, ou 0x69 com AD0 em ALTO. A bússola responde em 0x0C depois que a placa liga o modo bypass do chip, como as bibliotecas fazem. NCS fica puxado para ALTO para I2C.

Serve para drones, robôs que se equilibram e bússolas que continuam funcionando inclinadas. Num robô na Arena, ele sente a inclinação, o giro e a direção reais do robô.
