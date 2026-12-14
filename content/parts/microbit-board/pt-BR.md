<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **placa estilo micro:bit** é uma placa de 3,3 V feita para aprender. Na frente dela há 25 LEDs vermelhos numa grade de 5 × 5 e dois botões, A e B. Por dentro há um acelerômetro, que sente inclinação e chacoalhões, uma bússola e um sensor de temperatura. Durante uma Execução, você ajusta a inclinação, o chacoalhão, a direção da bússola e a temperatura com os seus Estímulos.

Seus pinos são contatos dourados ao longo da borda de baixo. Os anéis grandes, 0, 1, 2, 3V e GND, são os fáceis de ligar; os contatos pequenos são os outros pinos. Ela fica na Bancada, ao lado da protoboard. Mantenha 5 V longe dos seus pinos.

Você a programa em MicroPython: comece com `from microbit import *` e depois use `display.show(Image.HEART)`, `button_a.is_pressed()` ou `accelerometer.get_x()`.
