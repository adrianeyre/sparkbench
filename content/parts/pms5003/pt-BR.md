<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **PMS5003** conta as partículas no ar. Uma pequena ventoinha puxa o ar pela sua caixa de metal, passando por um laser, e um sensor de luz conta os lampejos enquanto grãozinhos de poeira, fumaça e pólen passam flutuando. A partir das contagens, ele calcula PM1.0, PM2.5 e PM10: a massa das partículas menores que 1, 2,5 e 10 milésimos de milímetro em cada metro cúbico (µg/m³).

Ele envia uma mensagem de 32 bytes pela serial a 9600 baud uma vez por segundo (modo ativo), ou quando alguém pede (modo passivo). Sua ventoinha precisa de 5 V, mas os seus pinos seriais usam 3,3 V. SET em BAIXO o coloca para dormir; RESET em BAIXO o reinicia. Depois de ligar ou acordar, a ventoinha leva cerca de 30 segundos para se estabilizar antes que as leituras fiquem certas.

Serve para monitores de qualidade do ar que avisam sobre fumaça, pólen ou fumaça do trânsito.
