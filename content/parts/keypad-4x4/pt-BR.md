<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **teclado de membrana 4×4** é uma folha fina e flexível com 16 teclas: os dígitos de 0 a 9, as letras de A a D, * e #. Uma cauda em fita termina num conector de 8 vias, R1 a R4 e depois C1 a C4.

As teclas ficam onde 4 linhas de fileira cruzam 4 linhas de coluna. Apertar uma tecla liga sua fileira à sua coluna. Não há chip dentro, então um Programa acha a tecla por **varredura**. Ele puxa uma coluna para BAIXO de cada vez e lê qual fileira vai para BAIXO junto. A biblioteca Keypad faz isso para você.

Aperte três teclas que formem três cantos de um quadrado, e o quarto canto pode parecer apertado também. Isso se chama **ghosting** (efeito fantasma). Teclados de verdade fazem isso, e este também.

Na Bancada, aperte uma tecla durante uma Execução para mantê-la pressionada.
