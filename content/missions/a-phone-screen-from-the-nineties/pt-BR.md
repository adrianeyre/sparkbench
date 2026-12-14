## title

Uma tela de celular dos anos noventa

## summary

A tela Nokia 5110 é minúscula, cinza e muito barata. Ela funciona com 3,3 V, então alimente-a pelo pino de 3,3 V da placa e mostre um título.

## complete

A velha tela de celular funciona. Ela tem 84 pontos de largura e 48 de altura, e só funciona com 3,3 V. O pino da luz de fundo é um LED, então divide os mesmos 3,3 V.

## step:add-power

A placa tem um Programa em **C** que escreve um título. Selecione a placa para lê-lo.

Adicione a tela **Nokia 5110**. Ligue **GND** ao **GND**. Ligue **VCC** e **LIGHT** ao pino **3V3** da placa, não ao **5V**. Depois os cinco fios de sinal. **SCK** vai ao **D13** e **MOSI** ao **D11**. **CS** vai ao **D4**, **DC** ao **D5** e **RES** ao **D3**.

## step:run-it

Pressione **Executar**. O título aparece, com uma linha embaixo.

## tip:run-it

Pressione **Executar** e observe a tela.

## hint:needs-screen

Arraste uma tela **Nokia 5110** da gaveta **Peças**.

## hint:screen-not-powered

A tela precisa de **GND** no **GND**, e de **VCC** e **LIGHT** ambos no **3V3**.

## hint:screen-not-wired

Confira os cinco fios de sinal: **SCK** ao **D13**, **MOSI** ao **D11**, **CS** ao **D4**, **DC** ao **D5** e **RES** ao **D3**.

## hint:screen-blank

A tela ainda não mostra título. Ela precisa de **3V3**, não de **5V**, então confira os fios de alimentação. Depois pressione **Executar**.

## deeper:voltage

O chip 5110 foi feito para 3,3 V. Com 5 V ele pode ser danificado. Esta placa dá 5 V também nos pinos de sinal, o que quem monta de verdade resolve com resistores que reduzem o sinal. O simulador é mais bondoso que a vida real.
