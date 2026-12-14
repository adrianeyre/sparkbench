<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **AMG8833** (Grid-EYE) é uma câmera térmica com 64 pixels: uma grade de 8 × 8 termômetros infravermelhos atrás de uma lente minúscula. Ele vê o calor de pessoas, bichos, canecas e aquecedores de 0 a 80 °C, dez imagens por segundo, até no escuro.

Fica numa placa com VIN, GND, SCL e SDA, além de INT (um alarme quando um pixel passa de um nível definido) e AD0. Com AD0 em ALTO (como a placa o deixa) ele responde no endereço I2C 0x69; ligue AD0 ao terra para 0x68. Cada pixel é lido em quartos de grau; o termistor do próprio chip dá a temperatura da placa.

Serve para mostrar imagens de calor numa telinha, contar pessoas e encontrar coisas quentes.
