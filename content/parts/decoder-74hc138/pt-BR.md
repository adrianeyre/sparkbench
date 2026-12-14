<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **74HC138** é um decodificador de 3 para 8. Tem três entradas de endereço, A0 a A2, e oito saídas, Ȳ0 a Ȳ7.

O endereço é um número de 0 a 7. A saída com esse número vai a nível baixo, e todas as outras ficam em nível alto. Assim três pinos podem escolher uma entre oito coisas.

Ele só funciona quando Ē1 e Ē2 estão em nível baixo e E3 está em nível alto. Senão, todas as saídas ficam em nível alto.

Um LED do + por um resistor até uma saída acende quando essa saída é escolhida. Funciona de 2 V a 6 V.
