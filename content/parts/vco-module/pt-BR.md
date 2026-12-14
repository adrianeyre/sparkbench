<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **módulo VCO** é um oscilador controlado por tensão: um circuito que faz uma nota cuja altura é definida por uma tensão. Com 0 V no pino CV (tensão de controle), toca um dó grave. Cada volt a mais deixa a nota uma oitava mais aguda.

Tem três pinos: VCC e GND para a alimentação, e CV para a tensão de controle. CV é mantido em nível baixo dentro do módulo, então sem nada ligado ele toca sua nota mais grave.

VCOs são o coração de muitos sintetizadores. Ligue CV a um potenciômetro, a um sensor de luz ou a um sequenciador de passos para definir a altura.
