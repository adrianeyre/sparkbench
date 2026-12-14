<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **LM35** é um sensor de temperatura num encapsulamento TO-92 de três pernas. Sua saída, **VOUT**, é de **10 mV para cada grau Celsius**: 0,25 V a 25 °C e 1 V a 100 °C. Sem calibração e sem biblioteca: leia com `analogRead` e multiplique.

Com a face plana voltada para você, as pernas são **+VS**, **VOUT** e **GND**. Funciona de 4 a 30 V e consome só cerca de 60 µA, então quase não se aquece sozinho. Ligado desse jeito simples, lê de cerca de 2 °C até 150 °C.

Numa placa de 5 V, cada passo de um ADC de 10 bits é de cerca de 0,5 °C.
