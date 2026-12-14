<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **ADXL335** é um acelerômetro de três eixos com saídas analógicas. Cada um dos eixos X, Y e Z é uma tensão: **1,65 V** sem nenhuma força ao longo daquele eixo, e **0,33 V a mais para cada g** (até ±3 g). Deitado reto, Z sente a gravidade (1 g, então cerca de 1,98 V) e X e Y leem 1,65 V.

A placa GY-61 tem cinco pinos: VCC, X, Y, Z e GND. Seu regulador permite que ela funcione de 3 V a 5 V. Uma placa lê cada eixo com `analogRead`, então não precisa de biblioteca. Cada saída tem por trás a resistência de 32 kΩ do próprio chip.

Serve para medidores de inclinação, detectores de chacoalhão e controles de jogo simples. Num robô na Arena, ele sente a gravidade quando o robô se inclina.
