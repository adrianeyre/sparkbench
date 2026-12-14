<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **placa estilo D1 mini** é uma pequena placa Wi-Fi com ESP8266, mais ou menos do tamanho de um selo. O chip Wi-Fi e a sua memória flash ficam debaixo de uma tampa de metal, direto na placa. Ela funciona com 3,3 V, com pinos D0 a D8, uma entrada analógica (A0) e pinos de 5 V e 3,3 V para o resto do seu Circuito.

Seu LED azul fica no D4 e acende quando esse pino está em BAIXO. Você a programa em C ou MicroPython. Para poupar bateria, ela pode entrar em sono profundo, mas só acorda de novo se você ligar D0 a RST: quando o sono termina, D0 dá um pulso em BAIXO e reinicia a placa.

Use para sensores Wi-Fi que acordam, enviam uma leitura e voltam a dormir. No Sparkbench, a rede é de mentirinha, dentro do seu navegador.
