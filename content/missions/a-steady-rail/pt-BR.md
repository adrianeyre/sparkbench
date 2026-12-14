## title

Um trilho estável

## summary

Um regulador transforma uma tensão alta e instável em uma tensão mais baixa e estável. Monte um trilho a partir de uma fonte de 18 V.

## complete

O regulador baixou 18 V para uma tensão mais baixa e estável, e o LED acendeu com ela. Um 7805 dá 5 V, um 7812 dá 12 V e um AMS1117 dá 3,3 V. A tensão extra vira calor dentro do regulador. Os dois capacitores suavizam as oscilações.

## step:add-regulator

A fonte dá 18 V. Adicione um **regulador**. Qualquer um serve, como o **7805**, o **7812** ou o **AMS1117**. Ligue a perna **IN** dele ao trilho + e a perna **GND** ao trilho −. Deixe **OUT** livre.

## step:add-lamp

Adicione um **resistor** e um **LED vermelho** depois da perna **OUT**. Defina o resistor como 1 kΩ. Coloque a perna curta do LED no trilho −. Pressione **Executar**. O LED acende, e a saída fica bem abaixo de 18 V.

## step:add-capacitors

Adicione dois **capacitores eletrolíticos de 63 V** para suavizar o trilho. 18 V seria demais para um pequeno de 16 V. Coloque um entre **IN** e **GND**, e outro entre **OUT** e **GND**. As pernas longas deles vão para a tensão mais alta. Defina o de **IN** como 100 µF e o de **OUT** como 1 µF. Pressione **Executar**.

## hint:needs-regulator

Arraste um **regulador** da gaveta **Peças** para a placa.

## hint:input-not-wired

A perna **IN** do regulador precisa ir ao trilho +.

## hint:ground-not-wired

A perna **GND** do regulador precisa ir ao trilho −.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:needs-led

Adicione um **LED** depois da perna **OUT** do regulador.

## hint:output-voltage

A saída do regulador não está certa. Confira se as três pernas dele estão ligadas.

## hint:output-low

Quase nenhuma tensão sai. Confira se **IN** está no trilho + e **GND** no trilho −.

## hint:output-high

A saída está tão alta quanto a fonte. Confira se **OUT** é a perna que alimenta o LED.

## hint:led-current

A corrente do LED não está certa. O resistor está em 1 kΩ?

## hint:led-dark

O LED está apagado. Ele está no sentido certo e ligado à perna **OUT**?

## hint:needs-capacitors

Adicione dois **capacitores**, um de cada lado do regulador.

## hint:cap-not-wired

A perna curta de cada capacitor vai ao trilho −.

## deeper:wasted-heat

Um regulador linear queima o que não usa. Um 7805 em 18 V derruba 13 V. Com 100 mA passando, são 13 × 0,1 = 1,3 W de calor. Por isso uma queda grande desperdiça energia e esquenta.

## deeper:dropout

Um regulador precisa que a entrada fique um pouco acima da saída para funcionar. Um 7805 precisa de cerca de 7 V na entrada. Reguladores de baixa queda, como o LM2940, o LP2950 e o AMS1117, se viram com muito menos.
