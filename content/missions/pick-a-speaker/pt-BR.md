## title

Escolha um alto-falante

## summary

Um alto-falante é uma bobina de fio. Um de 4 Ω, 8 Ω ou 16 Ω precisa de um resistor para o 555 conseguir acioná-lo.

## complete

Seu alto-falante toca uma nota. O resistor de 100 Ω limita a corrente, então o temporizador consegue acionar a bobina. Um alto-falante de 4 Ω puxaria mais corrente, e um de 16 Ω menos, porque a bobina é a única coisa que a limita. O tamanho do alto-falante muda o volume dele, não o quanto a nota é aguda.

## step:add-resistor

O temporizador 555 já está pronto e faz uma nota. Coloque um **resistor** da saída do temporizador (pino 3) até uma coluna livre. Selecione-o e ajuste a **Resistência** para 100 Ω.

## step:add-speaker

Coloque um **alto-falante** da perna livre do resistor até o trilho −. Um **alto-falante (16 Ω)** é um bom começo. Um **alto-falante (4 Ω)**, um **mini alto-falante** ou o alto-falante simples também servem. A perna + dele vai para o resistor. Aperte **Executar**.

## hint:needs-resistor

Arraste um **resistor** da gaveta **Peças** e ajuste para 100 Ω.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Tire o Fio que liga os dois.

## hint:resistor-not-on-output

Uma perna do resistor deve dividir a coluna com a saída do temporizador, pino 3.

## hint:needs-speaker

Arraste um **alto-falante** da gaveta **Peças**.

## hint:speaker-not-in-chain

A cadeia deve ser: pino 3, o resistor, a perna + do alto-falante, a perna − do alto-falante, o trilho −.

## hint:keep-running

Deixe o circuito executando um pouco mais.

## hint:no-sound

Quase nenhuma corrente passa pelo alto-falante. Confira as pernas do alto-falante e o resistor.

## hint:stuck-on

A corrente passa o tempo todo. Confira se o temporizador tem o capacitor dele.

## deeper:coil-and-resistor

Em CC, um alto-falante é só a bobina dele. O resistor de 100 Ω e a bobina de 16 Ω estão em série, então quando a saída está alta

$$ I ≈ 4.3 V / (100 + 16) Ω ≈ 37 mA $$

Um alto-falante de 4 Ω puxaria cerca de 41 mA aqui. O resistor faz a maior parte da limitação, então uma bobina pequena sozinha puxaria corrente demais do temporizador.
