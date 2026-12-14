<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **SGP30** diz o quão fresco está o ar. Ele tem uma minúscula placa quente cuja resistência muda quando gases a tocam. Disso, ele estima dois números: eCO₂, um nível equivalente de dióxido de carbono em ppm (cerca de 400 ao ar livre, mais de 1000 numa sala abafada), e TVOC, o total de outros gases, como cheiros e solventes, em ppb.

Tem quatro pinos: VIN, GND, SCL e SDA, com um regulador para 3,3 V ou 5 V. Responde no endereço I2C 0x58. A placa quente consome cerca de 48 mA, muito mais que a maioria dos sensores.

Depois que uma placa o inicia, o SGP30 lê fixos 400 ppm e 0 ppb nos primeiros 15 segundos, enquanto a placa aquece. Depois disso, deve ser lido uma vez por segundo, para poder acompanhar como é o ar limpo.
