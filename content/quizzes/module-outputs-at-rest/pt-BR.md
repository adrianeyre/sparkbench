## title

Saídas de módulos em repouso

## summary

Cada módulo não sente nada de incomum. Preveja a tensão no pino OUT dele, ou a corrente que ele deixa passar por um LED.

## question:flame-at-rest

Um módulo sensor de chama tem alimentação de 5 V e não vê chama. Qual é a tensão no pino OUT dele?

## explain:flame-at-rest

Um sensor de chama só puxa OUT para baixo quando vê uma chama. Em repouso, um resistor interno mantém OUT em cima, na tensão de alimentação: 5 V.

## question:line-sensor-over-white

Um sensor seguidor de linha tem alimentação de 5 V e fica a 10 cm acima de papel liso. Qual é a tensão no pino OUT dele?

## explain:line-sensor-over-white

O sensor só puxa OUT para baixo quando está bem perto de uma superfície. A 10 cm, um resistor interno mantém OUT em cima, na tensão de alimentação: 5 V.

## question:knock-at-rest

Um módulo sensor de batida tem alimentação de 5 V e ninguém bate. Qual é a tensão no pino OUT dele?

## explain:knock-at-rest

Um sensor de batida puxa OUT para baixo quando sente uma batida. Em repouso, um resistor mantém OUT em cima, na tensão de alimentação: 5 V.

## question:reed-module-no-magnet

Um módulo de chave reed tem alimentação de 3,3 V e não há ímã por perto. Qual é a tensão no pino OUT dele?

## explain:reed-module-no-magnet

Um ímã puxa OUT para baixo ao fechar a chave reed. Sem ímã, um resistor mantém OUT em cima, na tensão de alimentação: 3,3 V.

## question:heat-switch-cool

Um módulo chave de calor mantém OUT em nível baixo em uma sala fria. Um resistor de 330 Ω e um LED vermelho vão da alimentação de 5 V até OUT. O LED derruba cerca de 1,8 V. Que corrente flui?

## explain:heat-switch-cool

Em uma sala fria, a chave do módulo liga OUT ao terra, então a corrente tem um caminho de volta. O resistor tem 5 − 1,8 = 3,2 V sobre ele. 3,2 V ÷ 330 Ω dá cerca de 9,7 mA.

## question:gas-in-clean-air

Um módulo sensor de gás mantém OUT em nível baixo em ar limpo. Um resistor de 470 Ω e um LED vermelho vão da alimentação de 9 V até OUT. O LED derruba cerca de 1,8 V. Que corrente flui?

## explain:gas-in-clean-air

Em ar limpo, a chave do módulo liga OUT ao terra. O resistor tem 9 − 1,8 = 7,2 V sobre ele. 7,2 V ÷ 470 Ω dá cerca de 15 mA.

## question:water-module-dry

Um módulo sensor de água mantém OUT em nível baixo enquanto suas trilhas estão secas. Um resistor de 1 kΩ e um LED vermelho vão da alimentação de 5 V até OUT. O LED derruba cerca de 1,8 V. Que corrente flui?

## explain:water-module-dry

Enquanto as trilhas estão secas, a chave do módulo liga OUT ao terra. O resistor tem 5 − 1,8 = 3,2 V sobre ele. 3,2 V ÷ 1000 Ω dá 3,2 mA.

## question:voltage-module-on-nine

Um módulo sensor de tensão mede uma bateria de 9 V. Ele divide a tensão por 5. Qual é a tensão no pino S dele?

## explain:voltage-module-on-nine

Os dois resistores do módulo dividem a tensão da bateria na proporção de 4 para 1. O pino S recebe um quinto de 9 V: 1,8 V.
