<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **MOC3021** é um opto-TRIAC. Dentro do chip, um LED infravermelho ilumina um TRIAC minúsculo. Cerca de 15 mA pelo LED disparam o TRIAC. Não há fio entre as duas metades, só luz.

É um chip de 6 pinos, com um ponto marcando o pino 1. O pino 1 é o ânodo do LED e o pino 2, o cátodo. Os pinos 4 e 6 são o TRIAC. Os pinos 3 e 5 não são usados. O LED precisa de um resistor em série.

Use para que um pino da placa dispare um TRIAC maior, como um BT136, que chaveia uma lâmpada da rede elétrica. O vão de luz mantém a placa separada da rede.

Na Bancada isso é uma simulação, então é seguro experimentar. Nunca mexa na rede elétrica de verdade. Ela pode matar.
