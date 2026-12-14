<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **módulo sensor de tensão** é um divisor de tensão numa placa pequena: um resistor de 30 kΩ e um de 7,5 kΩ. Ele divide por cinco a tensão no seu terminal de parafuso, então até 25 V viram até 5 V, seguros para o pino analógico de uma placa de 5 V.

Ponha a tensão a medir em **VCC** e **GND**, e leia **S**. Multiplique o que você lê por cinco para obter a tensão de volta. O pino **+** não está ligado a nada.

É usado para vigiar uma bateria ou um painel solar.
