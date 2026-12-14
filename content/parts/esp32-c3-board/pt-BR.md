<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **placa estilo ESP32-C3** é uma placa minúscula de 3,3 V feita em torno do chip ESP32-C3. Ao contrário do ESP32 maior, ela tem um só núcleo de processador RISC-V, Wi-Fi e Bluetooth LE, e o seu próprio USB, com uma pequena antena de cerâmica numa das pontas.

Ela tem 13 pinos GPIO, e os GPIO 0 a 4 conseguem ler tensões analógicas. O botão BOOT está ligado ao GPIO 9, então o seu Programa pode lê-lo como um botão (apertado é BAIXO). Seu LED azul fica no GPIO 8 e acende quando esse pino está em BAIXO. Mantenha sinais de 5 V longe dos seus pinos.

Use, em C ou MicroPython, para pequenos aparelhos Wi-Fi, como um botão de campainha que envia uma mensagem para a rede. No Sparkbench, a rede é de mentirinha, dentro do seu navegador.
