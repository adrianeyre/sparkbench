<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O módulo **MQ-7** traz um sensor de gás que sente **monóxido de carbono (CO)**. Dentro da tampa de malha, uma conta de dióxido de estanho é aquecida a algumas centenas de graus; quanto mais gás no ar, menor sua resistência. Ele detecta de cerca de 20 a 2000 ppm.

O módulo tem quatro pinos: **VCC** (5 V), **GND**, **AO** e **DO**. **AO** é a tensão sobre um resistor de carga em série com o sensor, então sobe conforme o gás sobe: leia com `analogRead`. **DO** vai a nível baixo quando AO passa do nível definido pelo botão azul, para um alarme simples sem programa.

O aquecedor consome cerca de 150 mA, demais para o pino de 3,3 V de uma placa, e precisa de cerca de 30 s para aquecer: até lá, AO lê alto. O MQ-7 de verdade deve alternar seu aquecedor entre 5 V e 1,4 V; este o mantém ligado, como a maioria dos módulos de hobby é usada. Use como aviso de monóxido de carbono perto de uma caldeira ou aquecedor, nunca como o único alarme de uma casa.
