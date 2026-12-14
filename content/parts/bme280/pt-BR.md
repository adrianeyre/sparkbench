<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **BME280** é uma pequena estação meteorológica num só chip. Ele mede temperatura, umidade (quanto vapor de água o ar contém, em porcentagem) e pressão do ar, o que também dá a sua altura acima do nível do mar.

Parece o BMP280 e tem os mesmos seis pinos: VCC, GND, SCL, SDA, CSB e SDO. Funciona só com 3,3 V. Fala I2C em 0x76 (0x77 com SDO em nível alto), ou SPI quando CSB é puxado para baixo. O ID do chip é diferente do BMP280, então uma biblioteca de BMP280 não inicia um BME280, e vice-versa.

Como o BMP280, ele mede quando você pede (modo forçado) ou sozinho de tempos em tempos (modo normal), e uma biblioteca transforma seus números brutos em unidades reais com números de calibração guardados no chip.
