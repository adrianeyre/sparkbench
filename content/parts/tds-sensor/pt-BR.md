<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **sensor de TDS** mede os sólidos totais dissolvidos: quanto sal, minerais e outras coisas estão dissolvidos na água, em partes por milhão (ppm). A água da torneira costuma ter 100–300 ppm, e a água da chuva fica perto de 0.

Uma sonda de dois pinos vai na água e o seu cabo se encaixa numa pequena placa com três Pinos: A (o sinal), + (3,3–5,5 V) e −. A vai de 0 V até cerca de 2,3 V para 0 a 1000 ppm, seguindo a curva cúbica da placa: ppm = (133,42 V³ − 255,86 V² + 857,39 V) × 0,5. A água morna conduz melhor, então a leitura sobe cerca de 2 % para cada °C acima de 25 °C; um Programa corrige isso dividindo a tensão por 1 + 0,02 × (temperatura − 25).

Ajuste os **Sólidos dissolvidos (TDS)** e a **Temperatura** da água durante uma Execução.
