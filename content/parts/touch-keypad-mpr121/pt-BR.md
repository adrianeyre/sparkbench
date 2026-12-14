<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **teclado de toque** tem 12 áreas, de 0 a 11, que sentem seu dedo sem peças móveis. Um chip do tipo MPR121 mede cada área. Um dedo perto de uma área muda a carga que ela guarda, e sua leitura cai.

O chip fala por **I2C** no endereço 0x5A, ou 0x5B a 0x5D se você o mudar. Seu pino **IRQ** vai a nível BAIXO quando um toque começa ou termina. Ele o solta quando o Programa lê quais áreas estão tocadas.

Funciona com 3,3 V. Ligá-lo a 5 V pode danificá-lo.

Na Bancada, toque numa área durante uma Execução para segurá-la.
