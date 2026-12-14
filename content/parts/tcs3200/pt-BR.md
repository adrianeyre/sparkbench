<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **TCS3200** é um sensor de cor que responde com uma onda quadrada no pino OUT. Quanto mais forte a luz pelo filtro escolhido, maior a frequência. Uma placa mede isso com `pulseIn`, e você pode vê-la num osciloscópio.

Os pinos S2 e S3 escolhem o filtro: ambos baixos para vermelho, baixo e alto para azul, alto e baixo para claro (sem filtro), ambos altos para verde. Os pinos S0 e S1 escalam a frequência: ambos baixos desligam a saída, depois 2%, 20% ou 100% da velocidade total. OE em nível baixo liga a saída.

Fica numa placa quadrada com o chip sensor no meio e quatro LEDs brancos em volta, que iluminam o que está na frente. Serve para máquinas separadoras de cores e seguidores de linha que distinguem cores.
