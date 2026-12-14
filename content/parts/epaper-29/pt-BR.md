<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **tela de e-paper** parece papel impresso. Grãozinhos pretos e brancos se mexem quando a tela muda e depois ficam parados. Ela mantém a imagem mesmo sem energia.

Esta tem 2,9 polegadas, com 296 por 128 pixels. Conversa por SPI. Uma atualização completa leva cerca de 2 segundos e a tela pisca em preto e branco ao limpar. Uma atualização parcial é mais rápida. Enquanto trabalha, o pino BUSY fica em nível alto. Espere BUSY ir a nível baixo antes de enviar mais.

É usada em placas e quadros de clima que mudam pouco.
