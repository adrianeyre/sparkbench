## title

Escolha um chip de melodia

## summary

Um chip de melodia guarda uma música e a toca sozinho. O UM66 toca Jingle Bells, e o UM3481 toca Ode à Alegria.

## complete

Seu chip toca a música dele. Ele guarda a canção por dentro e envia cada nota ao piezo como um sinal rápido de liga e desliga. Os dois chips precisam de apenas três pernas, então cabem num cartão musical. Eles funcionam com 3 V: mais de cerca de 4,5 V os danificaria.

## step:add-chip

A bateria dá 3 V, como uma pilha de botão num cartão. Adicione um **chip de melodia**. O **CI de melodia (UM3481)** toca Ode à Alegria. O **CI de melodia (UM66)** também serve. A perna VDD vai a + e a perna VSS vai a −.

## step:add-piezo

Adicione um **disco piezo** da perna OUT do chip ao trilho −. Pressione **Executar** e ligue o som.

## hint:needs-chip

Arraste um **CI de melodia** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:chip-power

A perna VDD do chip precisa ir ao trilho +.

## hint:chip-ground

A perna VSS do chip precisa ir ao trilho −.

## hint:needs-piezo

Arraste um **disco piezo** da gaveta **Peças**.

## hint:piezo-not-on-out

A perna + do piezo precisa estar na mesma coluna que a perna OUT do chip.

## hint:keep-running

Deixe o circuito rodando um pouco mais.

## hint:no-sound

O piezo não recebe sinal. Confira as pernas do chip e a perna + do piezo.

## hint:stuck-on

A tensão do piezo nunca cai. Confira se a perna − dele vai ao trilho −.

## deeper:same-chip-new-tune

Os dois chips são o mesmo projeto com uma música diferente gravada. O UM3481 toca um pouco mais rápido, a cerca de 180 batidas por minuto. Cada um puxa cerca de 0,1 mA, então uma pilha de botão pode mantê-los por dias.
