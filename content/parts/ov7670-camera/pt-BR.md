<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **OV7670** é um pequeno módulo de câmera: um sensor de imagem de 640 × 480 atrás de uma lente num suporte de rosca. Uma placa o configura escrevendo nos seus registradores por SCCB (I2C no endereço 0x21, em SIOC e SIOD), dá a ele um relógio em XCLK e lê cada quadro um byte de cada vez por D0–D7, no ritmo de PCLK, HREF e VSYNC.

Sua fileira de 2 × 9 pinos tem 3V3, GND, SIOC, SIOD, VSYNC, HREF, PCLK, XCLK, D7–D0, RESET e PWDN. SIOC e SIOD precisam de pull-ups de 4,7 kΩ para 3,3 V, que o módulo não tem. Ele funciona só com 3,3 V: 5 V o estraga. Na placa, RESET está puxado para ALTO e PWDN para BAIXO.

Escolha a **Imagem na frente da câmera** durante uma Execução; um Programa que lê um quadro vê essa imagem.
