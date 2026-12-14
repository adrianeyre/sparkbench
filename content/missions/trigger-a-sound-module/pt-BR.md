## title

Disparar um módulo de som

## summary

Alguns módulos esperam um disparo. Apertar um botão faz um módulo de efeitos sonoros ou uma bateria tocar uma vez.

## complete

O módulo toca uma vez quando você aperta o botão. Enquanto o botão está solto, um resistor fraco dentro do módulo mantém TRIG em 0 V. Apertar o botão liga TRIG a +, então ele vai a nível alto, e o módulo inicia seu som. Uma campainha de porta, uma bateria, um pad de bumbo ou um módulo de laser funcionam todos do mesmo jeito.

## step:add-module

Adicione um **módulo de som com disparo**. Um **Módulo de efeitos sonoros** é um bom começo. Uma **Campainha de porta**, um **Módulo de bateria**, um **Pad de bumbo** ou um **Módulo de som de laser** também serve. A perna VCC vai ao fio vermelho e a perna GND ao fio preto. Deixe a perna TRIG em uma coluna só dela por enquanto.

## step:add-button

Adicione um **botão de pressão** do fio vermelho até a perna TRIG do módulo. Pressione **Executar**, depois selecione o botão e use **Pressionar e segurar**.

## hint:needs-module

Arraste um **módulo de som com disparo** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o fio que os liga.

## hint:module-power

A perna VCC do módulo precisa estar na mesma coluna que o fio vermelho.

## hint:module-ground

A perna GND do módulo precisa estar na mesma coluna que o fio preto.

## hint:needs-button

Arraste um **botão de pressão** da gaveta **Peças**.

## hint:trigger-low

O disparo ainda está em nível baixo. Segure o botão com **Pressionar e segurar** e confira se ele liga + à perna TRIG.

## deeper:edge-trigger

Esses módulos iniciam na borda de subida, no instante em que TRIG vai de baixo para alto. Depois tocam até o fim, mesmo que você solte logo. O resistor fraco por dentro mantém TRIG em 0 V, então a entrada nunca fica flutuando e o módulo nunca toca sozinho.
