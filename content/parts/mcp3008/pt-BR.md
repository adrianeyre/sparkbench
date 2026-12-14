<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **MCP3008** é um conversor analógico-digital (ADC) com oito entradas. Ele mede a tensão em qualquer um dos seus canais, CH0 a CH7, como um número de 0 a 1023, em que 1023 é a tensão no seu pino VREF. Ele envia esse número para uma placa por SPI. Dois canais também podem ser lidos como um par, para medir a diferença entre eles.

É um chip de 16 pinos com um entalhe na ponta do pino 1. Os oito canais ficam ao longo de um lado. Do outro lado ficam a alimentação (VDD e VREF, depois AGND e DGND) e os seus quatro pinos SPI: CLK, DOUT, DIN e CS. Uma leitura começa quando CS vai para BAIXO e um bit de início chega em DIN. A resposta volta em DOUT, um bit por pulso de relógio.

Ele dá oito entradas analógicas a uma placa que não tem nenhuma, como o computador estilo Pi. Use para botões giratórios, joysticks e sensores de luz ou de temperatura. Alimente com 3,3 V para uma placa de 3,3 V, para que DOUT nunca passe do que os pinos da placa aguentam.
