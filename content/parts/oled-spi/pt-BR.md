<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Esta **tela OLED** é a de 0,96 polegada, 128 por 64, mas conversa por SPI em vez de I2C. O SPI é mais rápido, então as animações ficam suaves.

Tem sete pinos. D0 é o clock (SCK) e D1 é a entrada de dados (MOSI). CS escolhe a tela, DC diz se um byte é um comando ou uma imagem, e RES a reinicia.

É usada para gráficos e animações rápidos.
