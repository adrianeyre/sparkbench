## title

Ouvir com fones de ouvido

## summary

Fones de ouvido são tão sensíveis que um sinal fraco basta. Um resistor mantém o 555 seguro.

## complete

Você consegue ouvir a nota nos seus fones. O resistor de 1 kΩ mantém a corrente baixa, cerca de 5 mA, mais que suficiente para uma bobina de fone de 16 Ω. Um buzzer ficaria calado com tão pouco. Uma bobina tão leve faz som mesmo com um empurrãozinho.

## step:add-resistor

O temporizador 555 está pronto e toca uma nota. Adicione um **resistor** da saída do temporizador (pino 3) até uma coluna livre. O valor de 1 kΩ é o ideal.

## step:add-phones

Adicione **fones de ouvido** da perna livre do resistor até o trilho −. Um **fone de ouvido** pequeno também serve. A perna + vai ao resistor. Pressione **Executar**.

## hint:needs-resistor

Arraste um **resistor** da gaveta **Peças**. O valor dele é 1 kΩ.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o fio que os liga.

## hint:resistor-not-on-output

Uma perna do resistor precisa estar na mesma coluna que a saída do temporizador, o pino 3.

## hint:needs-phones

Arraste **fones de ouvido** ou um **fone de ouvido** pequeno da gaveta **Peças**.

## hint:phones-not-in-chain

A cadeia precisa ir assim: pino 3, o resistor, a perna + dos fones, a perna − dos fones, o trilho −.

## hint:keep-running

Deixe o circuito funcionando um pouco mais.

## hint:no-sound

Quase nenhuma corrente passa. Confira as pernas dos fones e o resistor.

## hint:stuck-on

A corrente passa o tempo todo. Confira se o temporizador tem o seu capacitor.

## deeper:sensitive-coil

Fones de ouvido são de 16 Ω e um fone pequeno é de cerca de 32 Ω. Com o resistor de 1 kΩ a corrente é

$$ I ≈ 4.5 V / (1000 + 16) Ω ≈ 4.4 mA $$

A tensão nos fones é de apenas cerca de 70 mV. Uma bobina tão leve move um cone minúsculo, e é só disso que o seu ouvido precisa.
