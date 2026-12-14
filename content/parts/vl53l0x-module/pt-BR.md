<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **VL53L0X** é um sensor de distância a laser. Ele emite um pulso de luz laser infravermelha invisível e mede quanto tempo a luz leva para voltar: seu tempo de voo. Isso dá a distância em milímetros, de alguns centímetros até cerca de 2 m, e ele não se importa com a cor do alvo.

Fica numa pequena placa com um conector de seis pinos: VIN, GND, SCL, SDA, GPIO1 e XSHUT. Funciona com 3,3 V ou 5 V e responde no endereço I2C 0x29. Segure XSHUT em nível baixo e ele desliga; é assim que você dá endereços diferentes a dois sensores: mantenha um desligado, mude o endereço do outro e depois deixe o primeiro iniciar. GPIO1 vai a nível baixo quando uma leitura está pronta.

Cada leitura leva cerca de 33 ms por padrão; um orçamento de tempo maior dá leituras mais estáveis. Serve para detectar obstáculos em robôs, detectar mãos e medir distâncias curtas com precisão.
