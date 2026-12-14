<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **MLX90614** é um termômetro infravermelho: ele mede a temperatura de qualquer coisa para a qual aponta sem tocá-la, de −70 a 380 °C, e também a sua própria temperatura (a do ambiente). Ele olha por uma janelinha no topo da sua latinha de metal redonda, com um campo de visão de cerca de 90°, então chegue perto de objetos pequenos.

Fica numa pequena placa (muitas vezes marcada GY-906) com quatro pinos: VIN, GND, SCL e SDA. Ele conversa por I2C no endereço 0x5A, usando mensagens SMBus com um byte de verificação (PEC) no final. As leituras ficam prontas um quarto de segundo depois que ele liga.

Serve para termômetros de testa, para conferir uma caneca ou um aquecedor e para encontrar pontos quentes num circuito.
