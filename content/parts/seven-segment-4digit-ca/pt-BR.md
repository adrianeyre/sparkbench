<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **display de 7 segmentos de 4 dígitos** tem quatro dígitos num só bloco, com apenas 12 pinos. Nesta versão de ânodo comum, cada dígito tem o seu próprio pino comum (D1 a D4), ligado aos ânodos dos seus oito LEDs. Os pinos dos segmentos (a a g e dp) são compartilhados pelos quatro dígitos.

Essa é a diferença para a versão de catodo comum: aqui um dígito é escolhido colocando o seu pino em **ALTO**, e um segmento acende quando o seu pino é colocado em **BAIXO**. Um Programa escrito para um não mostra a coisa certa no outro até que os níveis sejam trocados.

Para mostrar quatro dígitos diferentes, faça **multiplexação**: escolha um dígito, ajuste os seus segmentos, espere alguns milissegundos e passe para o próximo. Feito rápido o bastante, o seu olho mistura tudo num número firme. Coloque um resistor em cada pino de segmento.

É usado em relógios, temporizadores e contadores.
