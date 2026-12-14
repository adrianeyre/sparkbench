<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **módulo estilo ESP-01** é uma placa minúscula que é pouco mais que um chip Wi-Fi ESP8266, a sua memória flash e uma antena impressa em cobre. Ele funciona com 3,3 V e tem só oito pinos em duas fileiras: 3,3 V, GND, RST, CH_PD, TX, RX, GPIO 0 e GPIO 2.

Ele não tem conector USB, nem regulador de tensão, nem circuito de reinício próprio. Ligue CH_PD (habilitação do chip) a 3,3 V, senão ele nunca liga, e nunca dê 5 V a ele. Seu LED azul fica no pino TX e acende quando esse pino está em BAIXO. Duas fileiras de pinos tão juntinhas não cabem numa protoboard, então ele fica na Bancada e você liga cada pino.

Use para colocar Wi-Fi num pequeno aparelho: um botão no GPIO 0 ou um LED no GPIO 2 que se comunica com a rede, programado em C. No Sparkbench, a rede é de mentirinha, dentro do seu navegador.
