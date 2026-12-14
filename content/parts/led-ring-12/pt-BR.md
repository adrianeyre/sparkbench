<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Este **anel de LED RGB** tem 12 LEDs coloridos num círculo. Cada LED tem um chip minúsculo dentro (estilo WS2812B), então você pode definir a cor de cada LED.

A placa envia todas as cores por um fio de dados até DIN. Cada LED fica com a sua cor e passa o resto adiante por DOUT, então anéis e fitas podem ser encadeados.

Cada LED puxa até 60 mA no branco total. Um pequeno resistor (300 a 500 Ω) no fio de dados e um capacitor grande na alimentação ajudam a funcionar com confiabilidade. Funciona com 5 V.
