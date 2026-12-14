## title

Escolha um módulo detector

## summary

Um módulo de chama, de linha, de obstáculo IR ou reed puxa o pino OUT para nível baixo quando sente algo. Acenda um LED com ele.

## complete

Seu detector funciona. O módulo mantém OUT em nível alto enquanto não sente nada, então o LED fica sem corrente. Quando sente algo, ele puxa OUT para baixo. Isso deixa a corrente fluir do fio vermelho pelo resistor e pelo LED para dentro do módulo. Um módulo sensor de chama, um sensor seguidor de linha, um sensor de obstáculo IR e um módulo chave reed funcionam todos assim. Os módulos de gás, calor, água, luz e toque funcionam ao contrário.

## step:add-module

Adicione um **módulo detector**. Um **Módulo sensor de chama** é uma boa escolha. Um **Sensor seguidor de linha**, um **sensor de obstáculo IR** ou um **Módulo chave reed** funciona do mesmo jeito. O VCC vai junto ao fio vermelho, o GND junto ao fio preto e o OUT junto à perna curta do LED. Pressione **Executar**. Ele não sente nada, então o LED fica apagado.

## step:sense-something

Selecione o módulo e abaixe a **Distância do obstáculo** para 10 cm, como se uma chama estivesse perto. O módulo puxa OUT para baixo e o LED acende.

## tip:sense-something

Selecione o módulo e depois mude o estímulo dele enquanto o circuito roda. Para um sensor de chama, deslize **Distância do obstáculo** para baixo.

## hint:needs-module

Arraste um **módulo detector** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:vcc-not-to-plus

O VCC do módulo precisa estar na mesma coluna que o fio vermelho.

## hint:gnd-not-to-minus

O GND do módulo precisa estar na mesma coluna que o fio preto.

## hint:out-not-to-led

O OUT do módulo precisa estar na mesma coluna que a perna curta do LED.

## hint:led-dark

O LED está aceso, mas o módulo não sente nada. Confira se a perna curta do LED está em OUT, e não no fio preto.

## hint:led-lit-early

O LED está aceso, mas o módulo não sente nada. Confira se a perna curta do LED está em OUT, e não no fio preto.

## hint:led-lit

A corrente do LED ainda não está certa.

## hint:senses-nothing

O LED continua apagado. Selecione o módulo e abaixe a **Distância do obstáculo** para 10 cm.

## deeper:open-collector-style

Cada módulo tem um resistor pequeno que mantém OUT em nível alto, e uma chave que liga OUT ao terra quando sente algo. O LED fica entre o fio vermelho e OUT, então só acende quando a chave puxa OUT para baixo. Os módulos de gás, calor, água, luz e toque fazem o oposto. Eles mantêm OUT em nível baixo em repouso e o empurram para cima quando sentem algo. Para esses, o LED vai entre OUT e o fio preto.
