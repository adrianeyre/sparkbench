<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **tela TFT redonda** mostra cores completas num círculo de 1,28 polegada. Sua memória ainda guarda uma imagem quadrada de 240 por 240 pixels, mas só o círculo do meio aparece: qualquer coisa que você desenhar nos cantos fica fora do vidro.

Ela conversa por SPI em SCL (o relógio) e SDA (os dados). CS a escolhe, DC diz se é comando ou dado, e RST a reinicia. BL desliga a luz de fundo quando puxado para BAIXO.

Desenhe coisas redondas centradas no pixel (120, 120): mostradores, medidores e ponteiros de relógio cabem perfeitamente.

É usada para mostradores, medidores e telas de relógio inteligente.
