<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **SW-420** é um módulo sensor de vibração. Seu sensor é uma minúscula lata com uma mola dentro: quando o módulo está parado, a mola toca o contato e a chave fica fechada; quando ele chacoalha, o contato se rompe repetidamente. Um comparador na placa compara isso com o potenciômetro azul de sensibilidade.

Tem três pinos: VCC, GND e DO. Funciona de 3,3 V a 5 V. DO fica em nível baixo enquanto o módulo está parado e vai a alto enquanto é sacudido com mais força do que o potenciômetro permite; a luz verde mostra quando DO está baixo. Gire o potenciômetro para torná-lo mais ou menos sensível.

Ele diz a uma placa que algo chacoalhou, não com que força. Serve para alarmes de batida, monitores de máquina de lavar e alarmes antifurto.
