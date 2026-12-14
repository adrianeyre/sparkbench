<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O módulo **MQ-135** traz um sensor de gás que sente **amônia, benzeno, fumaça e dióxido de carbono (CO2)**. Dentro da tampa de malha, uma conta de dióxido de estanho é aquecida a algumas centenas de graus; quanto mais gás no ar, menor sua resistência. Ele detecta de cerca de 10 a 1000 ppm de amônia, e o ar fresco é lido como cerca de 400 ppm de CO2.

O módulo tem quatro pinos: **VCC** (5 V), **GND**, **AO** e **DO**. **AO** é a tensão sobre um resistor de carga em série com o sensor, então sobe conforme o gás sobe: leia com `analogRead`. **DO** vai a nível baixo quando AO passa do nível definido pelo botão azul, para um alarme simples sem programa.

O aquecedor consome cerca de 150 mA, demais para o pino de 3,3 V de uma placa, e precisa de cerca de 20 s para aquecer: até lá, AO lê alto. A biblioteca MQ135 transforma a leitura numa estimativa de CO2: o ar fresco ao ar livre é cerca de 400 ppm, e acima de cerca de 1000 ppm uma sala fica abafada. Use para saber quando uma sala precisa de ar fresco.
