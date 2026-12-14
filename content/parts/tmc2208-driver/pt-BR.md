<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **TMC2208** é um driver de motor de passo quase silencioso. Ele cabe no mesmo soquete StepStick que um A4988.

VIO recebe os 3,3 V ou 5 V da placa. VM recebe a alimentação do motor, até 36 V. EN em nível baixo o liga.

Cada pulso em STEP move o motor um micropasso. DIR define o sentido em que ele gira.

MS1 e MS2 escolhem 8, 2, 4 ou 16 micropassos por passo. Com os dois em nível baixo, ele usa 8.
