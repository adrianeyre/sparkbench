## title

Contas com amplificadores operacionais quádruplos e comparadores

## summary

O TL074 segue as regras do LM324. O LM2903 e o LM2901 puxam as saídas para nível baixo.

## question:tl074-follower

Um amplificador operacional de um TL074 é um seguidor. A entrada dele vem de 10 kΩ acima de 20 kΩ em 9 V. Qual é a tensão na saída dele (pino 1)?

## explain:tl074-follower

A entrada é dois terços de 9 V: 6 V. O seguidor a copia, então a saída é 6 V.

## question:tl074-gain-load

Um amplificador operacional de um TL074 tem ganho de 2 e entrada de 1,5 V. Que corrente flui por uma carga de 2,2 kΩ na saída dele?

## explain:tl074-gain-load

A saída é 2 × 1,5 V = 3 V. A carga conduz 3 V ÷ 2200 Ω, cerca de 1,4 mA.

## question:lm2903-plus

A entrada + de um LM2903 vem de 10 kΩ acima de 4,7 kΩ, em 9 V. Qual é a tensão na entrada +?

## explain:lm2903-plus

Os 4,7 kΩ ficam com 4,7 ÷ 14,7 de 9 V, que é cerca de 2,9 V.

## question:lm2903-led

A entrada + do LM2903 (2,9 V) está abaixo da entrada − (4,5 V), então a saída dele puxa para nível baixo. Um LED amarelo e 1 kΩ estão ligados de +9 V à saída. Que corrente flui pelo LED?

## explain:lm2903-led

Uma saída em nível baixo age como uma chave para −. O resistor fica com cerca de 9 − 1,8 = 7,2 V, então 7,2 V ÷ 1000 Ω dá cerca de 7,2 mA.

## question:lm2901-led

Um LM2901 está montado do mesmo jeito, com o LED verde em 470 Ω. A saída dele puxa para nível baixo. Que corrente flui pelo LED?

## explain:lm2901-led

O resistor fica com cerca de 9 − 2 = 7 V, então 7 V ÷ 470 Ω dá cerca de 15 mA.

## question:lm2901-resistor

Com a saída do LM2901 em nível baixo, qual é a tensão sobre o resistor de 470 Ω do LED?

## explain:lm2901-resistor

O LED verde fica com cerca de 2 V dos 9 V, e a saída em nível baixo fica com quase nada. O resistor fica com cerca de 7 V.
