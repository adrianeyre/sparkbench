<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **shield de LCD com teclado** é um Shield com um LCD de caracteres 16x2 e cinco botões: SELECT, LEFT, UP, DOWN e RIGHT. Ele se encaixa por cima de uma placa estilo Uno ou Mega, então você ganha uma tela e um teclado de menu sem nenhuma ligação.

O LCD usa os pinos 8 (RS), 9 (E) e 4 a 7 (D4 a D7), então em C você escreve `LiquidCrystal lcd(8, 9, 4, 5, 6, 7);`. Um pequeno trimpot ajusta o contraste.

Os cinco botões dividem um só pino, o A0. Cada botão liga o A0 ao terra num ponto diferente de uma cadeia de resistores (uma escada de resistores), então cada um dá uma tensão diferente. `analogRead(A0)` lê cerca de 0 para RIGHT, 145 para UP, 329 para DOWN, 505 para LEFT, 741 para SELECT e 1023 para nenhum. O seu programa confere em qual faixa o número cai.
