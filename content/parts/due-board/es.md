<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **placa estilo Due** es una placa grande y rápida construida alrededor del SAM3X8E, un chip ARM de 32 bits que funciona a 84 MHz. Tiene la misma disposición de pines que la placa estilo Mega, pero trabaja a **3,3 V**: una señal de 5 V en un pin la daña.

Tiene 12 entradas analógicas, de A0 a A11, y dos pines **DAC**, DAC0 y DAC1. Un DAC (convertidor digital-analógico) da una tensión real y estable, no un pulso PWM: analogWrite en un pin DAC fija un nivel entre unos 0,55 V y 2,75 V.

Su puerto USB nativo le permite hacer de teclado o ratón. Aliméntala por USB o con 7–12 V en VIN.
