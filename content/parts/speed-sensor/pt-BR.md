<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Este **sensor de velocidade** é um sensor óptico de fenda com uma roda codificadora de 20 fendas. Um LED infravermelho brilha através da fenda até um fototransistor, e um comparador LM393 transforma isso num sinal digital limpo. Quando a roda gira, **OUT** vai para ALTO enquanto uma aleta bloqueia a luz e para BAIXO enquanto uma fenda a deixa passar.

A placa tem três pinos: VCC, GND e OUT, e funciona de 4,5 V a 5,5 V. A roda dá **20 pulsos a cada volta**, então uma placa que os conta (de preferência com uma interrupção) calcula a velocidade: pulsos em um segundo ÷ 20 × 60 dá as rotações por minuto.

Serve para medir a velocidade e a distância das rodas de um robô, a velocidade de ventoinhas e para tacômetros.
