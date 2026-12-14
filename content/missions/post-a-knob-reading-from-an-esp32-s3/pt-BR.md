## title

Envie a leitura de um botão com um ESP32-S3

## summary

Uma placa estilo ESP32-S3 pode entrar no Wi-Fi. Ligue um botão ao pino IO4 e a placa envia a leitura dele para um servidor de mentirinha.

## complete

Sua placa entrou no Wi-Fi de mentirinha e enviou a leitura do botão. O botão é um divisor de tensão: a perna do meio dele dá uma tensão entre 0 V e 3,3 V, e o ADC da placa a transforma em um número. O LED RGB da placa fica verde quando um POST funciona. Nada sai do seu navegador.

## step:add-knob

A **placa estilo ESP32-S3** está na bancada com o programa carregado. Adicione um **potenciômetro** (um botão). Uma perna de fora vai ao pino **3V3** da placa e a outra ao pino **GND**. A perna do meio vai ao pino **IO4**. Pressione **Dica** para ver onde.

## step:run

Pressione **Executar** e abra o **Monitor de rede**. Espere alguns segundos. Cada POST leva a leitura do botão.

## tip:run

Pressione **Executar**, depois abra o **Monitor de rede** e espere alguns segundos.

## hint:needs-knob

Arraste um **potenciômetro** da gaveta **Peças**.

## hint:knob-not-on-io4

A perna do meio do botão precisa dividir uma coluna com o pino **IO4** da placa.

## hint:knob-not-on-3v3

Uma perna de fora do botão precisa dividir uma coluna com o pino **3V3** da placa.

## hint:knob-not-on-gnd

A outra perna de fora precisa dividir uma coluna com o pino **GND** da placa.

## hint:no-post

Pressione **Executar** e espere alguns segundos. A placa precisa entrar no Wi-Fi primeiro.

## deeper:adc-reading

O ESP32-S3 tem um ADC de 12 bits, então lê de 0 a 4095. Com o botão no meio, o IO4 fica em cerca de 1,65 V, então a leitura é cerca de metade de 4095. Gire o botão e o próximo POST mostra um número novo.
