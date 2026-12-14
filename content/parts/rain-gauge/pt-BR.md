<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **pluviômetro de báscula** mede a chuva. Um funil pinga a chuva numa pequena gangorra com um baldinho de cada lado. Quando um deles enche com 0,2794 mm de chuva, ele vira, esvazia e coloca o outro debaixo do funil, e um ímã nela fecha um interruptor reed por um instante.

Ele tem dois fios, A e B: as duas pontas do interruptor. Ligue um a um Pino da placa configurado como INPUT_PULLUP e o outro a GND, e conte cada pulso curto em BAIXO, de preferência com uma interrupção: chuva em mm = viradas × 0,2794.

Ajuste a **Chuva** em mm/h durante uma Execução; chuva forte é 10 mm/h ou mais.
