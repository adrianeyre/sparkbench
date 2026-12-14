## title

Escolha um sensor de movimento

## summary

Um PIR ou um mini PIR levanta a saída quando algo quente se move por perto. Acenda um LED com ele.

## complete

Sua luz de movimento funciona. Quando nada se move, o pino OUT do módulo fica baixo. Quando alguém chega ao alcance, OUT fica alto e o LED acende. Um PIR sente o calor de um corpo que se move.

## step:add-module

Adicione um módulo **sensor de movimento**. O **Sensor de movimento PIR** ou o **Mini sensor PIR** servem. O VCC dele fica perto do fio vermelho, o GND perto do fio preto e o OUT perto do resistor de 330 Ω. Pressione **Executar**. Ninguém está por perto, então o LED fica apagado.

## step:someone-comes

Selecione o módulo e baixe a **Distância do obstáculo** para 100 cm, como se alguém se aproximasse. O LED acende.

## tip:someone-comes

Selecione o módulo e depois deslize a **Distância do obstáculo** para baixo enquanto o Circuito funciona.

## hint:needs-module

Arraste um módulo **sensor de movimento** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:vcc-not-to-plus

O VCC do módulo deve dividir a coluna com o fio vermelho.

## hint:gnd-not-to-minus

O GND do módulo deve dividir a coluna com o fio preto.

## hint:out-not-to-led

O OUT do módulo deve dividir a coluna com o resistor de 330 Ω.

## hint:led-dark

O LED está aceso, mas ninguém está por perto. Confira se OUT não está ligado ao fio vermelho.

## hint:led-lit-early

O LED está aceso, mas ninguém está por perto. Confira se OUT não está ligado ao fio vermelho.

## hint:led-lit

A corrente dos LEDs ainda não está certa.

## hint:nobody-near

O LED ainda está apagado. Selecione o módulo e baixe a **Distância do obstáculo** para 100 cm.

## deeper:three-kinds

Um sensor PIR (infravermelho passivo) fica de olho em um corpo quente que se move pelo seu campo de visão. O mini PIR faz o mesmo em uma caixa menor. O módulo de radar RCWL-0516 é diferente: ele emite ondas de rádio e escuta o movimento no que volta, então enxerga através de paredes finas e plástico, o que um PIR não consegue.
