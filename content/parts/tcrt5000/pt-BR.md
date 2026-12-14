<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **sensor reflexivo** tem um LED infravermelho e um fototransistor lado a lado num bloco preto, ambos olhando para o mesmo lado. A luz do LED só chega ao transistor se bater em algo na frente dele. Uma superfície branca a poucos milímetros devolve muita luz; uma preta, ou distante, devolve muito pouca.

Tem quatro terminais: o ânodo (A) e o cátodo (K) do LED, e o coletor (C) e o emissor (E) do transistor. Não tem resistores próprios. Ponha um resistor em série com o LED (cerca de 220 Ω a 5 V) e um resistor de pull-up da alimentação ao coletor. A tensão do coletor fica então baixa sobre uma superfície branca e alta sobre uma preta. Funciona melhor a cerca de 2 a 3 mm da superfície.

É o sensor dentro da maioria dos módulos seguidores de linha, e serve para seguir uma linha, contar marcas numa roda e detectar papel numa impressora.
