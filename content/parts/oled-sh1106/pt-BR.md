<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Esta **tela OLED** tem 1,3 polegada de lado a lado, um pouco maior que a usual de 0,96 polegada. Tem 128 por 64 pixels e conversa por I2C.

Seu chip é o SH1106, não o SSD1306. O SH1106 tem 132 colunas de memória e mostra as colunas de 2 a 129. Se você usar um driver do SSD1306, a imagem se desloca dois pixels e deixa uma listra na borda. Use o driver do SH1106.

É usada para texto e ícones maiores.
