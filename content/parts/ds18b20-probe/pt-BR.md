<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **DS18B20** é um chip de termômetro digital, aqui selado num tubo de aço inoxidável com cabo à prova d'água, para ficar na água, na terra ou no freezer. Ele mede de −55 a 125 °C, com precisão de ±0,5 °C, em passos de 0,5 °C até 0,0625 °C, dependendo da resolução escolhida.

Fala no barramento **1-Wire**: um fio de dados, **DQ** (amarelo), mais **VDD** (vermelho) e **GND** (preto). A placa começa cada mensagem com um pulso de reset, e cada sonda tem seu próprio código ROM de 64 bits, então várias sondas podem dividir um pino. DQ precisa de um resistor pull-up de **4,7 kΩ** para a alimentação: a sonda e a placa só puxam a linha para baixo.

Uma leitura completa de 12 bits leva 750 ms. Se você ler antes de pedir uma conversão, recebe 85 °C, o valor com que ele liga.
