<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **74HC245** passa oito sinais entre dois lados, A e B. Ele se chama transceptor de barramento.

Quando DIR está em nível alto, B0 a B7 copiam A0 a A7. Quando DIR está em nível baixo, A copia B. Cada saída é forte, então ele pode reforçar sinais fracos.

Quando OĒ está em nível alto, ele solta os dois lados. Aí outros chips podem usar os mesmos fios. É assim que muitos chips dividem um barramento de dados.

Funciona de 2 V a 6 V e tem 20 pinos.
