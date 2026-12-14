<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Este display tem quatro caracteres feitos de **14 segmentos** cada um. Com 14 segmentos ele pode mostrar letras e também números.

Um chip HT16K33 o aciona por I2C. Seu endereço vai de 0x70 a 0x77, definido por jumpers de solda, então até oito podem dividir os mesmos dois fios.

É usado para palavras e códigos curtos, como o nome de um menu ou um erro.
