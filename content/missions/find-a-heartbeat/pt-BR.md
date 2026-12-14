## title

Encontre um batimento

## summary

Um MAX30102 ilumina a ponta de um dedo e observa a luz diminuir a cada batimento do coração. Uma placa conta os batimentos.

## complete

Seu monitor de batimentos funciona. O sangue absorve mais luz toda vez que o coração o empurra pelo seu dedo. O MAX30102 envia as leituras de luz para a placa por I2C. A placa encontra as quedas, mede o tempo entre elas e mostra os batimentos por minuto.

## step:add-sensor

Adicione um **sensor de frequência cardíaca MAX30102**. O VIN vai ao pino **5V** da placa e o GND junto ao fio preto. O SDA vai ao **A4** e o SCL ao **A5**.

## step:put-a-finger-on

Pressione **Executar** e abra o **Monitor Serial**. Selecione o sensor e ligue **Dedo no sensor**. Depois de alguns batimentos, a placa mostra os batimentos por minuto.

## tip:put-a-finger-on

Pressione **Executar**, depois selecione o sensor e ligue **Dedo no sensor**.

## hint:needs-sensor

Arraste um **sensor de frequência cardíaca MAX30102** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:vin-not-to-5v

O VIN do sensor precisa estar na mesma coluna que o pino **5V** da placa.

## hint:gnd-not-to-minus

O GND do sensor precisa estar na mesma coluna que o fio preto.

## hint:sda-not-on-a4

O SDA do sensor precisa estar na mesma coluna que o pino **A4** da placa.

## hint:scl-not-on-a5

O SCL do sensor precisa estar na mesma coluna que o pino **A5** da placa.

## hint:no-beats

A placa ainda não encontrou um batimento. Pressione **Executar**, ligue **Dedo no sensor** e espere alguns segundos.

## deeper:red-and-infrared

O MAX30102 tem um LED vermelho e um LED infravermelho. O sangue que carrega oxigênio os absorve de maneira diferente. Comparar as duas leituras pode mostrar quanto oxigênio o sangue carrega. Esta Missão só conta batimentos com a luz infravermelha.
