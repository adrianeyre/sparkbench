<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **módulo de 4 relés** tem quatro relés, cada um com sua própria entrada. Ele permite que uma placa chaveie lâmpadas, bombas e outras cargas.

Ligue VCC a 5 V, GND a GND e IN1 a IN4 a pinos da placa. As entradas são ativas em nível baixo: ponha um pino em LOW e o relé dele liga com um clique. O LED vermelho dele também acende.

Cada relé tem três bornes de parafuso. COM fica ligado a NC quando o relé está desligado, e a NO quando está ligado.

As entradas passam por optoacopladores. O jumper JD-VCC liga a alimentação dos relés a VCC. Tire-o e alimente JD-VCC com seus próprios 5 V para manter os relés separados da placa.
