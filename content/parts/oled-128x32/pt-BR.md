<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Esta **tela OLED** é uma tira fina, com 128 pixels de largura e 32 de altura. Os pixels OLED fazem a própria luz, então não há luz de fundo.

Conversa por I2C, nos dois fios SDA e SCL, no endereço 0x3C. Usa o mesmo chip do OLED maior, o SSD1306, então o mesmo código desenha nela.

É usada para uma linha de status fina em montagens pequenas.
