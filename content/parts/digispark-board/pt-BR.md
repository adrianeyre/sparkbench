<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **placa estilo Digispark** é uma placa minúscula feita em torno do ATtiny85, um chip de oito pinos. Ela não tem conector USB: a ponta da placa tem o formato de um plugue USB, então ela vai direto no computador.

Ela tem seis pinos, de P0 a P5, e nenhuma porta serial. Em vez disso, a biblioteca DigiKeyboard a transforma num **teclado USB**: um Programa pode digitar texto e apertar teclas no computador. DigiKeyboard.delay espera mantendo o USB funcionando.

P3 e P4 levam os sinais USB; P3 tem um pull-up de 1,5 kΩ, então lê ALTO sem nada ligado. Seu LED fica no P1. Alimente pelo USB, ou com 7–16 V em VIN.
