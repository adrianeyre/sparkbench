<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **GP2Y1010** é um sensor óptico de poeira barato, numa caixa preta com um furo atravessado. Lá dentro, um LED infravermelho brilha através do furo, e um sensor de luz inclinado capta a luz que a poeira espalha na direção dele: quanto mais poeira, maior a tensão em Vo.

O LED precisa piscar: coloque LED em BAIXO, espere 0,28 ms, leia Vo com analogRead e então deixe LED voltar para ALTO, mais ou menos a cada 10 ms. Vo fica em cerca de 0,9 V no ar limpo e sobe cerca de 0,5 V para cada 0,1 mg/m³ de poeira. Ele precisa de um resistor de 150 Ω e um capacitor de 220 µF na alimentação do LED (V-LED), que as placas adaptadoras comuns já têm.

Serve para alarmes de poeira e controles de purificadores de ar.
