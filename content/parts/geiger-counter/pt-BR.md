<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **contador Geiger** conta radiação ionizante. Seu tubo Geiger–Müller comprido de vidro é cheio de gás a 400 V: cada partícula que passa por ele causa uma minúscula avalanche de corrente, que a placa transforma num clique no buzzer, numa piscada do LED e num pulso na saída.

Sua fileira de três pinos tem GND, 5V e VIN. Apesar do nome, VIN é a saída: com pull-up, ela vai para BAIXO por cerca de 100 µs a cada contagem. Ligue-a a um Pino da placa e conte as bordas de descida com uma interrupção. As contagens chegam ao acaso: cerca de 151,5 por minuto para cada µSv/h, então a radiação de fundo (cerca de 0,1 µSv/h) dá umas 15 por minuto.

Ajuste o **Nível de radiação** em µSv/h durante uma Execução.
