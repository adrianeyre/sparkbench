<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **receptor IR** capta a luz infravermelha (IR) invisível de um controle remoto. Ele só ouve luz que pisca 38.000 vezes por segundo (38 kHz), então o sol e as lâmpadas não o enganam. Ele tira a cintilação e entrega só o padrão de rajadas.

É uma pequena cúpula preta sobre três pernas. Com a cúpula virada para você, as pernas são OUT, GND e VCC, nessa ordem. Funciona de 2,7 V a 5,5 V. OUT fica em ALTO e vai a BAIXO enquanto cada rajada dura, então é **ativo em nível baixo**.

Um controle remoto envia uma **mensagem IR** no código NEC. Começa com uma rajada de 9 ms e uma pausa de 4,5 ms. Depois vêm 32 bits: o endereço, o endereço invertido, o comando e o comando invertido. Pausas curtas entre rajadas significam 0 e pausas longas significam 1. Enquanto uma tecla é mantida, o controle envia um curto código de repetição.

Na Bancada, todo receptor IR que não está coberto ouve todas as mensagens IR, então você não precisa apontar nada. Marque a Configuração **Coberto** dele para pôr uma mão sobre ele: assim não ouve nada.

Use para controlar lâmpadas, robôs e menus com um controle remoto, ou para uma placa enviar mensagens a outra com um LED infravermelho.
