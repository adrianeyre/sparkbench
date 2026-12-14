<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **chave thumbwheel BCD** mostra um dígito de 0 a 9. Clique no + ou no − para mudá-lo. Seus quatro pinos dão o dígito como um número binário: pino 1, pino 2, pino 4 e pino 8.

Cada bit ligado une seu pino ao pino comum C. Ligue C a GND e use INPUT_PULLUP, assim um bit ligado é lido como LOW.

Some os valores dos pinos lidos como LOW para ter o dígito. Para 6, os pinos 2 e 4 leem LOW.
