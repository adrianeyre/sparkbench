<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **placa ESP32-S3** é uma placa de microcontrolador rápida construída em torno do módulo ESP32-S3-WROOM-1. Tem Wi-Fi e Bluetooth, 44 pinos com 20 entradas analógicas e PWM em todos os pinos GPIO. Funciona com 3,3 V, então não ligue sinais de 5 V direto nos pinos dela.

Tem duas entradas USB-C: uma passa por um chip USB-serial para gravar e para o monitor Serial, e a outra vai direto ao USB do próprio chip. Seu LED RGB no GPIO 48 é endereçável: você define sua cor com código NeoPixel.

É larga, então cobre a maior parte das fileiras de uma protoboard. Use para aparelhos com Wi-Fi que precisam de muitas entradas, programados em C ou MicroPython.
