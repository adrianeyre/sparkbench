<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **anemômetro de conchas** mede a velocidade do vento. Três conchas num eixo giram com o vento, e um ímã no eixo fecha um interruptor reed uma vez a cada volta. O interruptor fecha uma vez por segundo para cada 2,4 km/h de vento.

Tem dois fios, A e B: as duas pontas do interruptor. Ligue um a um Pino da placa configurado como INPUT_PULLUP e o outro a GND; o Pino lê BAIXO enquanto o interruptor está fechado (aqui, durante metade de cada volta). Conte as bordas de descida, de preferência com uma interrupção, durante alguns segundos: km/h = fechamentos por segundo × 2,4.

Ajuste a **Velocidade do vento** durante uma Execução. Ele fica junto com o cata-vento e o pluviômetro numa estação meteorológica.
