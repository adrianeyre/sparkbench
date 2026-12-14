<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **SCD40** é um sensor de CO₂ minúsculo que mede o gás carbônico de verdade com som: um pulso de luz esquenta o CO₂ na sua câmara e um microfone minúsculo o escuta (sensoriamento fotoacústico). Ele também mede temperatura e umidade, e lê de 400 a 2000 ppm.

Fica numa pequena placa com VIN, GND, SCL e SDA e conversa por I2C no endereço 0x62, com cada palavra seguida de um byte de verificação. Comece a medição periódica e ele dá uma nova leitura a cada 5 segundos; pergunte se os dados estão prontos antes de lê-los.

Serve para pequenos monitores de CO₂ para quartos e salas de aula.
