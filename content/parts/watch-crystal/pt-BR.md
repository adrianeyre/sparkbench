<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **cristal de relógio** é um cristal de quartzo minúsculo num tubinho fino de metal. Ele vibra 32.768 vezes por segundo. Esse número é 2 multiplicado por ele mesmo 15 vezes, então um contador que o divide ao meio 15 vezes pulsa exatamente uma vez por segundo.

É por isso que relógios de parede e de pulso o usam. Ele é lento demais para o oscilador a cristal principal de um microcontrolador, que precisa de 0,4 MHz ou mais.

Com uma porta NOT, um resistor de realimentação e dois capacitores pequenos, ele forma um **oscilador Pierce**: a saída da porta vira uma onda quadrada na frequência do cristal.
