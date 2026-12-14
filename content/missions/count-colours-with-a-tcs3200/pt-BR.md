## title

Contar cores com um TCS3200

## summary

Um TCS3200 transforma cada cor da luz em um fluxo de pulsos. Uma placa cronometra os pulsos e acende o LED da cor mais forte.

## complete

Seu sensor de cor funciona. O TCS3200 tem quatro filtros de cor. A placa escolhe um com os pinos S2 e S3 e mede quanto tempo OUT fica em nível baixo. Um pulso mais curto significa mais daquela cor. A placa acende o LED vermelho, verde ou azul para a mais forte.

## step:add-sensor

Adicione um **Sensor de cor TCS3200**. Seus pinos S0, S1, S2 e S3 vão para os pinos **D4**, **D5**, **D6** e **D7** da placa. O OUT vai para **D8**. O VCC vai para o pino **5V** da placa e o GND junto ao fio preto.

## step:show-red

Pressione **Executar**. A placa imprime a duração do pulso de cada cor. Depois selecione o sensor e escolha a predefinição **Tomate maduro** para a sua **Cor**. O LED vermelho acende.

## tip:show-red

Pressione **Executar**, depois selecione o sensor e escolha a predefinição **Tomate maduro** para **Cor**.

## hint:needs-sensor

Arraste um **Sensor de cor TCS3200** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o fio que os liga.

## hint:vcc-not-to-5v

O VCC do sensor precisa estar na mesma coluna que o pino **5V** da placa.

## hint:gnd-not-to-minus

O GND do sensor precisa estar na mesma coluna que o fio preto.

## hint:s0-not-on-d4

O S0 do sensor precisa estar na mesma coluna que o pino **D4** da placa.

## hint:s3-not-on-d7

O S3 do sensor precisa estar na mesma coluna que o pino **D7** da placa.

## hint:out-not-on-d8

O OUT do sensor precisa estar na mesma coluna que o pino **D8** da placa.

## hint:no-reading

A placa não imprimiu nenhuma leitura de cor. Pressione **Executar** e confira os fios do sensor.

## hint:red-lit

A corrente do LED vermelho ainda não está certa.

## hint:colour-not-red

O LED vermelho está apagado. Selecione o sensor e escolha a predefinição **Tomate maduro** para **Cor** enquanto o circuito funciona.

## deeper:pulse-timing

O TCS3200 transforma luz em uma onda quadrada. Quanto mais luz da cor escolhida, mais rápida é a onda. Os pinos S0 e S1 reduzem a escala da onda para que a placa consiga acompanhá-la. A placa mede quanto tempo OUT fica em nível baixo: um pulso curto é uma onda rápida, e uma onda rápida é uma cor forte.
