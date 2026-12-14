<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **SHT31** mede temperatura e umidade, e é um dos sensores baratos mais precisos: cerca de ±0,3 °C e ±2 % de umidade. Ele envia cada leitura com um checksum, então uma placa pode saber se a mensagem se embaralhou no caminho.

Fica numa pequena placa azul com VIN, GND, SCL, SDA, AD e AL. Um regulador permite que funcione com 3,3 V ou 5 V. Fala I2C em 0x44, ou 0x45 se você ligar AD em nível alto, então dois podem dividir um barramento. AL é uma saída de alerta para a qual a placa pode definir limites.

Dentro há um pequeno aquecedor. Ligue-o e a leitura esquenta alguns graus: ele serve para secar o sensor depois que ele ficou em ar muito úmido.
