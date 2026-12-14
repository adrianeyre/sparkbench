## title

Deslize em um sensor de gestos

## summary

Um APDS-9960 enxerga uma mão passando. Uma placa transforma cada deslize em um LED aceso.

## complete

Seu sensor de gestos funciona. O APDS-9960 tem quatro minúsculos sensores de luz que veem uma mão passar. A placa pergunta a ele por I2C para que lado a mão foi, imprime a resposta e acende aquele LED. Ele funciona com 3,3 V, então o VCC dele liga ao pino 3V3 da placa.

## step:add-sensor

Coloque um **sensor de gestos APDS-9960**. O VCC dele vai ao pino **3V3** da placa, **não** ao pino 5V, que poderia danificá-lo. O GND vai junto do fio preto, o SDA em **A4** e o SCL em **A5**.

## step:swipe-left

Aperte **Executar**. Selecione o sensor e aperte **Deslizar para a esquerda**. A placa imprime Left e o LED amarelo acende.

## tip:swipe-left

Aperte **Executar**, depois selecione o sensor e aperte **Deslizar para a esquerda**.

## hint:needs-sensor

Arraste um **sensor de gestos APDS-9960** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Tire o Fio que liga os dois.

## hint:vcc-not-to-3v3

O VCC do sensor deve dividir a coluna com o pino **3V3** da placa.

## hint:gnd-not-to-minus

O GND do sensor deve dividir a coluna com o fio preto.

## hint:sda-not-on-a4

O SDA do sensor deve dividir a coluna com o pino **A4** da placa.

## hint:scl-not-on-a5

O SCL do sensor deve dividir a coluna com o pino **A5** da placa.

## hint:no-swipe

A placa não viu nenhum deslize. Aperte **Executar** e depois aperte **Deslizar para a esquerda**.

## hint:left-lit

A corrente do LED amarelo ainda não está certa.

## hint:no-swipe-seen

O LED amarelo está apagado. Aperte **Executar**, selecione o sensor e aperte **Deslizar para a esquerda**.

## deeper:more-than-gestures

O APDS-9960 faz quatro trabalhos. Ele lê gestos, o quão perto está uma mão, a cor à frente dele e a luz do ambiente. Cada um é um Estímulo separado na peça. Esta Missão usa só os gestos.
