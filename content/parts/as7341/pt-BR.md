<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **AS7341** é um sensor de cor espectral. Em vez de só vermelho, verde e azul, ele divide a luz em oito faixas de cor estreitas, do violeta (415 nm) ao vermelho escuro (680 nm), e também mede a luz total e o infravermelho próximo: onze canais ao todo. Ele lê a cor do que está na frente dele.

A placa tem sete pinos: VIN, 3Vo, GND, SCL, SDA, INT e GPIO. Seu regulador permite que funcione com 3,3 V ou 5 V, e responde no endereço I2C 0x39. O chip tem seis conversores, então uma placa lê F1 a F4 primeiro e depois F5 a F8, trocando-os por dentro do chip.

Serve para comparar cores, verificar lâmpadas de plantas e fazer espectrômetros simples.
