<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **placa estilo Due** é uma placa grande e rápida feita em torno do SAM3X8E, um chip ARM de 32 bits que roda a 84 MHz. Ela tem a mesma disposição de pinos da placa estilo Mega, mas funciona com **3,3 V**: um sinal de 5 V num pino a estraga.

Ela tem 12 entradas analógicas, de A0 a A11, e dois pinos de **DAC**, DAC0 e DAC1. Um DAC (conversor digital-analógico) dá uma tensão de verdade e estável, não um pulso PWM: analogWrite num pino DAC define um nível entre cerca de 0,55 V e 2,75 V.

Sua porta USB nativa permite que ela funcione como teclado ou mouse. Alimente pelo USB ou com 7–12 V em VIN.
