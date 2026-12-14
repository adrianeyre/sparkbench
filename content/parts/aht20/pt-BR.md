<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **AHT20** é um sensor de temperatura e umidade de baixo custo. Ele mede a temperatura com precisão de cerca de ±0,3 °C e a umidade de cerca de ±2 %, o que é bastante para uma sala, um armário ou um vaso de planta.

Tem quatro pinos: VIN, GND, SCL e SDA. Funciona de 2,2 V a 5,5 V e sempre responde no endereço I2C 0x38, então só um pode ficar em cada barramento. Uma placa pede a medição, espera cerca de 80 ms enquanto um sinalizador de ocupado está ativo e depois lê temperatura e umidade juntas.

Ele substitui o AHT10, mais antigo, e as bibliotecas de um costumam funcionar com o outro.
