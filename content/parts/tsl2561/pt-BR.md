<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **TSL2561** é um sensor de luz que mede em lux, a unidade que diz o quão clara a luz parece para as pessoas. Lá dentro há dois fotodiodos: um vê a luz visível e a infravermelha, o outro só a infravermelha. Tirando um do outro, sobra a luz que o olho vê, então ele lê certo tanto sob a luz do sol quanto de lâmpadas e LEDs.

A pequena placa tem seis pinos: VCC, GND, SCL, SDA, ADDR e INT. Ela não tem regulador, então precisa de **3,3 V**: 5 V a estraga. ADDR escolhe o seu endereço I2C: ligado a GND é 0x29, solto é 0x39 e ligado a VCC é 0x49, então até três podem dividir um barramento. INT vai para BAIXO quando a luz sai de uma faixa que a placa define.

Serve para medidores de luz, lâmpadas que acendem ao anoitecer e telas que escurecem no escuro.
