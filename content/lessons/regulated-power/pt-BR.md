## title

Energia regulada

## summary

Um regulador 7805 transforma uma fonte irregular em 5 V estáveis.

## overview

Uma bateria não dá uma tensão estável. Ela vai caindo devagar enquanto se esgota. Uma fonte de tomada também pode oscilar. Muitos circuitos precisam da mesma tensão o tempo todo.

Um **regulador de tensão** resolve isso. O 7805 recebe uma tensão mais alta e entrega 5 V estáveis, desde que a entrada fique um pouco acima de 5 V.

Há um preço. O regulador só segura a tensão extra. Ele transforma esse extra em calor. Isso se chama **potência desperdiçada**. Quanto maior a diferença entre a entrada e a saída, mais calor.

O regulador também precisa de uma **queda mínima** (dropout). A entrada precisa ser um pouco mais alta que a saída, senão a saída também cai.

## components

- **Fonte CC**: 9 V no começo. Você pode mudar.
- **Capacitor**: 100 µF na entrada. Ele suaviza mudanças bruscas.
- **Regulador 7805**: três pinos. A entrada, o terra e uma saída estável de 5 V.
- **Capacitor pequeno**: 100 nF na saída. Ele mantém a saída calma.
- **Resistor**: 330 Ω, para proteger o LED.
- **LED**: verde. É a carga.

## circuit

Aperte **Executar**. O LED verde acende com 5 V estáveis.

Selecione a fonte e mude a **Tensão** dela. Com 12 V o LED fica exatamente igual. O regulador dá conta.

Agora baixe para 5 V. O LED fica mais fraco. A entrada está baixa demais para o regulador manter 5 V. Isso é o dropout.

## maths

O LED tem cerca de 2 V nele. O resto fica no resistor:

$$ I = (5 − 2) / 330 ≈ 9 mA $$

Agora estão passando {{ I(led-resistor) }}. O regulador derruba a tensão extra. Ele desperdiça:

$$ P = (Vin − 5) × I $$

Com {{ supply.voltage }} na entrada, isso dá cerca de {{ (supply.voltage - 5) * I(led-resistor) : W }}. Só {{ 5 * I(led-resistor) : W }} chegam à carga.

## deeper:dropout

Um 7805 precisa de cerca de 2 V a mais na entrada do que entrega na saída. Então um 7805 precisa de pelo menos 7 V na entrada. Um regulador **low-dropout** precisa de apenas alguns décimos de volt a mais. Por isso eles são usados com baterias: continuam funcionando enquanto a bateria se esgota e desperdiçam menos.
