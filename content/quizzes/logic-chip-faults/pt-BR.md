## title

Falhas em chips lógicos

## summary

Contadores, flip-flops, buffers e optoacopladores têm cada um um erro. Encontre-o.

## question:counter-clear-high

O clock pisca, mas os LEDs do contador nunca mudam. Qual fio está errado?

## hint:counter-clear-high

A entrada de limpeza de um contador precisa ficar em baixo para contar.

## explain:counter-clear-high

O fio extra mantém a entrada de limpeza do contador em alto. Um contador preso em limpeza não consegue contar: as saídas ficam em baixo.

## question:counter-unpowered

O clock pisca, mas os LEDs do contador ficam apagados. Qual fio está errado?

## hint:counter-unpowered

O pino 14 é a alimentação + do chip.

## explain:counter-unpowered

O fio do pino 14 está uma coluna fora, então o contador não tem alimentação.

## question:flip-flop-no-feedback

O flip-flop deveria piscar o LED na metade da velocidade do clock. O LED fica apagado. Qual fio é o problema?

## hint:flip-flop-no-feedback

A saída Q̄ realimenta a entrada D.

## explain:flip-flop-no-feedback

O fio de D (pino 2) está fora da fileira. Sem nada em D, o flip-flop não alterna.

## question:flip-flop-ground-wrong

O clock amarelo pisca, mas o LED do flip-flop fica apagado. Qual fio está errado?

## hint:flip-flop-ground-wrong

O pino 7 é a alimentação − do chip.

## explain:flip-flop-ground-wrong

O fio do pino 7 vai ao trilho +. Os dois pinos de alimentação estão em +, então o flip-flop não tem alimentação.

## question:schmitt-nand-disabled

Este pisca-pisca com NAND Schmitt deveria piscar o LED. O LED fica apagado. Qual peça está configurada errada?

## hint:schmitt-nand-disabled

A chave habilita a porta.

## explain:schmitt-nand-disabled

A chave de habilitação está desligada. Com uma entrada em baixo, a saída do NAND fica em alto, então o clock não roda.

## question:buffer-unpowered

O sensor lê claro, mas o LED do buffer fica apagado. Qual fio está errado?

## hint:buffer-unpowered

O pino 1 é a alimentação + deste chip.

## explain:buffer-unpowered

O fio do pino 1 está uma coluna fora, então o buffer não tem alimentação.

## question:buffer-led-backwards

A saída de um buffer 74HC4050 está em alto, mas o LED dele fica apagado. O que está errado?

## hint:buffer-led-backwards

Confira para que lado o LED está voltado.

## explain:buffer-led-backwards

O LED está no sentido errado, então nenhuma corrente passa.

## question:opto-input-open

A chave está ligada, mas o LED do optoacoplador fica apagado. Qual fio é o problema?

## hint:opto-input-open

O LED interno do chip precisa de um caminho de volta ao −.

## explain:opto-input-open

O fio do cátodo do chip (pino 2) ao − está fora da fileira. O LED interno não tem caminho de retorno, então nunca acende e nada atravessa o vão.

## question:opto-weak-input

A chave está ligada, mas o LED de saída deste 4N35 está quase apagado. Qual peça tem o valor errado?

## hint:opto-weak-input

Leia o valor do resistor de entrada.

## explain:opto-weak-input

O resistor de entrada é de 1 MΩ, então só alguns µA passam pelo LED interno do chip. Quase nenhuma luz atravessa o vão.
