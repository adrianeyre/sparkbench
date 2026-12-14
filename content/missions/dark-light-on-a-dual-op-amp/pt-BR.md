## title

Luz do escuro com um amplificador operacional duplo

## summary

Qualquer amplificador operacional duplo pode agir como comparador. Use um para acender um LED quando um sensor de luz vê escuridão.

## complete

Sua luz do escuro funciona. O amplificador operacional não tem realimentação, então só pergunta qual entrada é mais alta. Quando o lado do sensor de luz sobe acima do lado do botão, a saída salta para alto e o LED acende. Um LM358, TL072, NE5532, MCP6002 ou LM2904 faria esse trabalho.

## step:add-op-amp

Esta placa funciona com 5 V. Adicione um **amplificador operacional duplo**. Um **LM358** é um bom começo. Um **TL072**, **NE5532**, **MCP6002** ou **LM2904** também serve. Conte os pinos a partir do entalhe: o pino 8 vai ao fio vermelho e o pino 4 ao fio preto. O pino 3 (+) vai junto ao sensor de luz. O pino 2 (−) vai junto à perna do meio do botão. Pressione **Executar**.

## step:add-led

Adicione um **LED** do resistor de 330 Ω ao fio preto. A perna longa dele fica voltada para o resistor. Pressione **Executar**. A sala está clara, então o LED está apagado. Selecione o sensor de luz e deslize o **Nível de luz** para baixo até 1 lux.

## hint:needs-op-amp

Arraste um amplificador operacional duplo da gaveta **Peças**. Um LM358 é uma boa escolha.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o fio que os liga.

## hint:no-power

O pino 8 precisa estar na mesma coluna que o fio vermelho. O pino 4 precisa estar na mesma coluna que o fio preto.

## hint:plus-not-on-sensor

O pino 3 (a entrada + do primeiro amplificador operacional) precisa estar na mesma coluna que o sensor de luz.

## hint:minus-not-on-knob

O pino 2 (a entrada − do primeiro amplificador operacional) precisa estar na mesma coluna que a perna do meio do botão.

## hint:led-not-on-output

O resistor e o LED precisam formar uma cadeia do pino 1, a saída, até o fio preto. A perna longa do LED fica voltada para o resistor.

## hint:led-current

O LED ainda não está fazendo o que deveria.

## hint:still-bright

O LED está apagado. Faça escurecer: selecione o sensor de luz e reduza o **Nível de luz** enquanto o circuito funciona.

## deeper:low-supply

Todos os amplificadores operacionais duplos aqui têm as mesmas oito pernas, então podem ser trocados livremente. Confira a alimentação, porém. O MCP6002 é uma peça de 5,5 V. Seria danificado por 9 V. Por isso esta placa funciona com 5 V, que todos aceitam. O MCP6002 também consegue levar a saída quase até cada trilho. Um LM358 ou LM2904 para cerca de 1,5 V abaixo da alimentação.
