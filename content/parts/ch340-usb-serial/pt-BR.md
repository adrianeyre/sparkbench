<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **módulo USB-serial CH340** liga os pinos serial de uma placa ao computador. Ligue-o no USB e o Monitor Serial mostra o que a placa envia.

Cruze as linhas. O TXD do módulo vai no RX da placa, e o RXD dele vai no TX da placa. Ligue também os terras.

Defina a taxa de baud nos Ajustes dele igual à do programa. Se não forem iguais, o texto sai embaralhado.

Um jumper escolhe lógica de 5 V ou 3,3 V. Os pinos 5V e 3V3 também podem alimentar um circuito pequeno pelo USB.
