<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **MAX31865** lê uma sonda **PT100**: um fio fino de platina cuja resistência é 100 Ω a 0 °C e sobe cerca de 0,39 Ω a cada grau. O chip passa uma pequena corrente pela sonda e a compara com um resistor de referência preciso de 430 Ω, e então envia a razão por SPI como um número de 15 bits. Isso tem precisão de uma fração de grau de −200 a 550 °C.

A placa tem VIN, GND, 3V3 (a saída do seu próprio regulador), CLK, SDO, SDI e CS, além de DRDY, que vai para BAIXO quando uma leitura está pronta. A sonda vai no borne de parafuso verde com dois, três ou quatro fios: diga à biblioteca quantos. Uma conversão leva cerca de 60 ms. Se a sonda se soltar, o registrador de falhas avisa.

Serve para termômetros precisos para fazer cerveja, cozinhar, fornos e experimentos de ciências.
