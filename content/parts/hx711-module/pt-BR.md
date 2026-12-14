<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **HX711** é um amplificador e conversor feito para células de carga. A saída de uma célula de carga é minúscula, cerca de um milésimo da alimentação com carga total, então o HX711 a amplifica 128 vezes e a transforma num número de 24 bits.

Conversa com uma placa por dois fios próprios, não por I2C: a placa dá pulsos em **SCK** e lê cada bit em **DT**. O canal A (A+ e A−) lê com ganho de 128 ou 64, o canal B (B+ e B−) com 32. Faz 10 leituras por segundo. **E+** e **E−** alimentam a ponte da célula de carga.

É o coração de balanças de cozinha, de bagagem e de colmeias.
