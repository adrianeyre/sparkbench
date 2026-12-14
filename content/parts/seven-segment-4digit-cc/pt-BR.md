<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **display de 7 segmentos de 4 dígitos** tem quatro dígitos num só bloco, com apenas 12 pinos. Nesta versão de catodo comum, cada dígito tem o seu próprio pino comum (D1 a D4), ligado aos catodos dos seus oito LEDs. Os pinos dos segmentos (a a g e dp) são compartilhados pelos quatro dígitos.

Então você não consegue acender os quatro dígitos ao mesmo tempo com números diferentes. Em vez disso, você faz **multiplexação**: puxe o pino de um dígito para BAIXO, ajuste os segmentos para o seu número, espere alguns milissegundos e passe para o próximo dígito. Feito rápido o bastante, o seu olho mistura as piscadas e os quatro dígitos parecem acesos. Isso se chama persistência da visão.

Coloque um resistor em cada pino de segmento, não nos pinos dos dígitos, para que cada segmento receba a mesma corrente segura. Cada dígito só fica aceso um quarto do tempo, então parece um pouco mais fraco do que um dígito sozinho.

É usado em relógios, temporizadores e contadores.
