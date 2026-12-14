## title

Portas Schmitt e buffers

## summary

Preveja a saída de portas Schmitt, buffers e um conversor de nível.

## question:not-ls04

Uma porta NOT 74LS04 em 5 V tem a entrada em baixo e aciona uma carga de 1 kΩ. Aproximadamente que corrente passa na carga?

## explain:not-ls04

Baixo na entrada dá alto na saída. A saída 74LS age como 100 Ω em série com 5 V, então a corrente é 5 V ÷ 1100 Ω, cerca de 4,5 mA.

## question:schmitt-hct14

Um inversor Schmitt 74HCT14 em 5 V tem a entrada em baixo. Que tensão há na saída dele, com uma carga de 10 kΩ?

## explain:schmitt-hct14

Um inversor Schmitt continua invertendo a entrada. Baixo na entrada dá alto na saída: cerca de 5 V.

## question:schmitt-ls14

Um inversor Schmitt 74LS14 em 5 V tem a entrada em baixo e aciona uma carga de 1 kΩ. Aproximadamente que corrente passa na carga?

## explain:schmitt-ls14

Baixo na entrada dá alto na saída. Com os 100 Ω da saída 74LS, a corrente é cerca de 5 V ÷ 1100 Ω, ou 4,5 mA.

## question:schmitt-cd40106

Um inversor Schmitt CD40106 em 5 V tem a entrada em baixo. Que tensão há na saída dele, com uma carga de 10 kΩ?

## explain:schmitt-cd40106

Baixo na entrada dá alto na saída: cerca de 5 V.

## question:schmitt-nand-hc132

Uma porta NAND Schmitt 74HC132 em 5 V tem as duas entradas em baixo. Que tensão há na saída dela, com uma carga de 10 kΩ?

## explain:schmitt-nand-hc132

NAND é alta, a menos que as duas entradas sejam altas. As duas são baixas, então a saída é 5 V.

## question:schmitt-nand-cd4093

Uma porta NAND Schmitt CD4093 em 5 V tem uma entrada em alto e uma em baixo. Que tensão há na saída dela, com uma carga de 10 kΩ?

## explain:schmitt-nand-cd4093

Uma entrada é baixa, então a saída NAND é alta: cerca de 5 V.

## question:buffer-cd4050

Um buffer CD4050 em 5 V tem a entrada mantida em alto por uma chave. Que tensão há na saída dele, com uma carga de 10 kΩ?

## explain:buffer-cd4050

Um buffer copia a entrada, mas com uma saída forte. Alto na entrada dá alto na saída: cerca de 5 V.

## question:buffer-hc4050

Um buffer 74HC4050 em 5 V tem a entrada mantida em alto por uma chave e aciona uma carga de 1 kΩ. Aproximadamente que corrente passa na carga?

## explain:buffer-hc4050

Alto na entrada dá alto na saída. A saída deste buffer age como cerca de 200 Ω em série com 5 V, então a carga leva cerca de 5 V ÷ 1200 Ω, que é 4,2 mA.

## question:level-shifter-high-side

Um conversor de nível liga um lado de 3,3 V e um lado de 5 V. Sem nada pressionado, que tensão há no pino HV1 do lado de 5 V?

## explain:level-shifter-high-side

Cada canal tem um pull-up nos dois lados. Sem sinal puxando para baixo, o HV1 fica nos 5 V do lado alto.
