## title

Alarme de chuva com um comparador

## summary

Um comparador vigia um sensor de chuva e acende um LED quando o sensor molha. Dois chips podem fazer este trabalho.

## complete

Seu alarme de chuva funciona. O comparador só pergunta qual entrada é mais alta. Quando o sensor molhado levanta a entrada − acima da referência de 4,5 V, a saída é puxada para baixo e o LED acende. Um LM393 ou um LM2903 poderia fazer este trabalho.

## step:add-comparator

Uma referência de 4,5 V e um sensor de chuva estão prontos. Adicione um **comparador duplo**. Um **LM393** é um bom começo. Um **LM2903** também serve. O pino de alimentação (**vcc**) vai ao fio vermelho e o pino **gnd** ao fio preto. A entrada + vai junto à referência. A entrada − vai junto ao sensor de chuva.

## step:add-led

Adicione um **LED** do resistor de 1 kΩ até a saída do comparador. A perna longa fica virada para o resistor. Pressione **Executar**. Está seco, então o LED está apagado. Selecione o sensor de chuva e deslize a **Umidade** para cima até 80.

## hint:needs-comparator

Arraste um comparador duplo da gaveta **Peças**. Um LM393 é uma boa escolha.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:no-power

O pino **vcc** do comparador deve dividir a coluna com o fio vermelho. O pino **gnd** vai ao fio preto.

## hint:minus-not-on-sensor

A entrada − do comparador deve dividir a coluna com a perna de baixo do sensor de chuva, onde vai o resistor de 10 kΩ.

## hint:reference-wrong

A entrada + deveria estar em cerca de 4,5 V. Confira se ela divide a coluna com os dois resistores de 10 kΩ que formam a referência.

## hint:led-not-to-output

O resistor e o LED devem formar uma cadeia do fio vermelho até a saída do comparador, com a perna curta do LED na saída.

## hint:led-current

O LED ainda não está fazendo o que deveria.

## hint:still-dry

O LED está apagado. Molhe o sensor: selecione-o e aumente a **Umidade** enquanto o Circuito está rodando.

## deeper:open-collector

Estes comparadores têm saída em coletor aberto. Ela só consegue puxar para baixo. Quando − é maior que +, liga a saída a 0 V e o LED acende. Caso contrário, solta e o LED fica sem caminho. Seco, o sensor tem cerca de 40 kΩ e − fica perto de 1,8 V. Com 80 % de umidade ele cai para cerca de 4 kΩ e − sobe para cerca de 6,4 V.
