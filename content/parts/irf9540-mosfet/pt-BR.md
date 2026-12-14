<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **IRF9540** é um MOSFET canal P. Ele funciona de modo invertido em relação a um canal N. Ele liga quando a porta é puxada bem abaixo da fonte. Então ele chaveia o lado + de uma carga, o que se chama chaveamento no lado alto.

Vem num encapsulamento TO-220 com uma aba de metal. Com o lado escrito virado para você e as pernas para baixo, as pernas são porta, dreno e fonte. A aba de metal é ligada ao dreno.

Ligue a fonte ao + e a carga do dreno até o terra. Um resistor da porta até a fonte o mantém desligado. Puxe a porta cerca de 10 V para baixo para ligá-lo.

Um pino da placa não consegue fazer isso sozinho quando a alimentação está acima da tensão da própria placa. Use um MOSFET canal N pequeno ou um transistor NPN para puxar a porta para baixo.
