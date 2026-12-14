<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O módulo **MQ-3** traz um sensor de gás que sente **vapor de álcool**. Dentro da tampa de malha, uma conta de dióxido de estanho é aquecida a algumas centenas de graus; quanto mais gás no ar, menor sua resistência. Ele detecta de cerca de 0,05 a 10 mg/L de álcool no ar.

O módulo tem quatro pinos: **VCC** (5 V), **GND**, **AO** e **DO**. **AO** é a tensão sobre um resistor de carga em série com o sensor, então sobe conforme o gás sobe: leia com `analogRead`. **DO** vai a nível baixo quando AO passa do nível definido pelo botão azul, para um alarme simples sem programa.

O aquecedor consome cerca de 150 mA, demais para o pino de 3,3 V de uma placa, e precisa de cerca de 10 s para aquecer: até lá, AO lê alto. Bafômetros usam o mesmo sensor, com calibração contra amostras conhecidas. Use para projetos de bafômetro e para detectar bebida derramada.
