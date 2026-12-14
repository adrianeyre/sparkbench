<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **motor com redução N20 e encoder** é um minúsculo motor CC com uma caixa de engrenagens e um sensor que conta quanto ele girou. Um ímã no motor passa por dois sensores Hall, dando pulsos nos canais A e B: 3 por volta do motor, 300 por volta do eixo de saída.

Contar os pulsos diz quanto uma roda girou, e comparar A com B diz para que lado. O motor em si precisa de um driver, como o TB6612FNG.

É usado em rodas de robôs que precisam andar uma distância exata.
