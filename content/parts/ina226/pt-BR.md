<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **INA226** é um monitor de corrente e potência. A corrente passa de IN+ para IN− por um resistor shunt de 0,1 Ω na placa, e o chip mede a tensão minúscula sobre ele (2,5 µV por contagem). Ele também mede a tensão em VBUS, até 36 V (1,25 mV por contagem), e multiplica as duas para dar a potência.

A placa tem oito pinos: VCC, GND, SCL, SDA, ALE (alerta), VBS, IN+ e IN−. Ela funciona de 2,7 V a 5,5 V e, de fábrica, responde no endereço I2C 0x40; os pontos de solda A0 e A1 escolhem outros. Ligue VBS a IN− para acompanhar a própria alimentação da carga. ALE vai para BAIXO quando uma leitura passa de um limite que a placa define.

Serve para monitores de bateria, carregadores solares e para medir quanta energia um projeto gasta.
