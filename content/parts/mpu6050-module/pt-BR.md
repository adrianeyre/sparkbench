<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **MPU6050** é um sensor de movimento de seis eixos: um acelerômetro de três eixos, que sente para que lado a gravidade puxa e assim o quanto a placa está inclinada, e um giroscópio de três eixos, que mede a que velocidade ela gira. Ele também tem um sensor de temperatura e envia tudo isso a uma placa por I2C.

Fica numa pequena placa azul com um conector de oito pinos: VCC, GND, SCL, SDA, XDA, XCL, AD0 e INT. A placa tem seu próprio regulador de 3,3 V e pull-ups, então funciona com 3,3 V ou 5 V. Deixe AD0 aberto ou em nível baixo e ele responde no endereço 0x68; ligue AD0 em nível alto e ele responde em 0x69, então dois podem dividir um barramento. INT vai a nível alto quando o chip tem novidades para a placa, como um movimento brusco. XDA e XCL servem para um segundo sensor que raramente se usa.

O chip acorda dormindo: o begin() de uma biblioteca o acorda. Seu acelerômetro lê até ±2 g por padrão, e o giroscópio até ±250 °/s. Serve para robôs equilibristas, níveis de bolha, controles por gestos e contadores de passos.
