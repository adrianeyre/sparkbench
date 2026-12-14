<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **MAX6675** lê um **termopar tipo K**: dois metais diferentes soldados na ponta, que geram uma tensão minúscula, cerca de 41 µV por grau. O chip a amplifica, corrige pela temperatura de seus próprios terminais e a transforma num número de **0 a 1023,75 °C** em quartos de grau.

Ele só envia, por SPI: a placa puxa **CS** para baixo e lê 16 bits de **SO** com **SCK**. O bit 2 fica ativo quando o termopar está aberto, desconectado ou quebrado, e a biblioteca então lê NaN. Uma nova leitura fica pronta a cada 0,22 s.

Termopares medem onde outros sensores derretem: fornos, fornalhas, defumadores, ferros de solda e bicos de impressoras 3D.
