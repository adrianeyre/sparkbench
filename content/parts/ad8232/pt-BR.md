<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **monitor cardíaco AD8232** é uma pequena placa vermelha que mede o sinal elétrico do coração, um ECG (eletrocardiograma). Três adesivos na pele, ligados ao seu conector de 3,5 mm, captam alguns milésimos de volt; o chip AD8232 amplifica e filtra esse sinal e o transforma num traçado no seu pino OUTPUT.

O traçado mostra a forma de cada batida: uma pequena onda P, o pico R alto e pontudo e uma onda T arredondada. Leia OUTPUT com analogRead algumas centenas de vezes por segundo, ou veja no Plotter Serial. LO+ e LO− vão para ALTO quando um adesivo se solta, então um Programa consegue diferenciar um adesivo solto de uma linha reta. Puxar SDN para BAIXO coloca o chip para dormir. Ele funciona com 3,3 V.

Serve só para aprender, não para uso médico.
