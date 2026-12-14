<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **VEML7700** é um sensor de luz que mede em lux, desde a luz fraca de um quarto escuro (cerca de 0,004 lx por contagem) até o sol forte (cerca de 120 000 lx). Seu fotodiodo tem um filtro que imita o olho humano, e um segundo canal, branco, vê toda a luz visível.

A placa tem cinco pinos: VIN, 3Vo, GND, SCL e SDA. Seu regulador permite que funcione com 3,3 V ou 5 V, e 3Vo é a saída desse regulador. Ele sempre responde no endereço I2C 0x10. Uma placa escolhe um ganho e um tempo de integração: um tempo maior e um ganho mais alto enxergam luz mais fraca.

Serve para medidores de luz, lâmpadas de plantas e telas que acompanham a claridade de uma sala.
