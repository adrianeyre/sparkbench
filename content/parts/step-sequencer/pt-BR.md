<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **sequenciador de passos** toca um padrão de oito notas, uma de cada vez. Cada vez que o pino CLK (clock) vai a nível alto, ele passa para a nota seguinte. Depois da oitava nota, recomeça.

Tem três pinos: VCC e GND para a alimentação, e CLK. A velocidade do padrão depende de quão rápido você pulsa CLK. Um temporizador 555 funcionando como gerador de pulsos é um bom jeito de dar o clock a ele e tocar um ciclo constante.

Sequenciadores de passos são usados em música eletrônica para tocar ciclos repetidos, linhas de baixo e arpejos, que são as notas de um acorde tocadas uma depois da outra.
