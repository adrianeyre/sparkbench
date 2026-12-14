<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **display de 16 segmentos** mostra um caractere usando dezesseis LEDs em forma de barra e um ponto. Além do contorno de um dígito de 7 segmentos (com as barras de cima, de baixo e do meio divididas em duas), ele tem seis traços internos: três subindo a partir do meio e três descendo.

Com eles, ele consegue desenhar letras além de números, como as letras de um letreiro antigo.

Nesta versão de catodo comum, todos os catodos dos LEDs estão ligados ao pino COM. Ligue COM a 0 V e coloque cada pino de segmento em ALTO pelo seu próprio resistor. Vários desses podem ser multiplexados, um caractere de cada vez, como um display de 4 dígitos.

É usado para mostrar letras e palavras curtas.
