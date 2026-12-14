## title

Leia um medidor de luz

## summary

Um medidor de luz BH1750 diz a uma placa quão clara está a luz, em lux, por dois fios. Faça uma luz noturna com ele.

## complete

Seu medidor de luz funciona. O BH1750 mede a luz e envia um número para a placa por I2C, usando os pinos SDA e SCL. A placa imprime os lux. Quando a luz cai abaixo de 50 lx, o Programa da placa acende o LED, como uma luz noturna.

## step:add-meter

Coloque um medidor de luz **BH1750**. O pino VCC dele vai ao pino **5V** da placa e o pino GND perto do fio preto. O SDA dele vai a **A4** da placa e o SCL a **A5**. A placa já está executando o Programa dela.

## step:read-light

Pressione **Executar**. A placa imprime o nível de luz. Depois selecione o medidor e reduza o **Nível de luz** para 20 lx. O LED acende.

## tip:read-light

Pressione **Executar**, depois selecione o medidor e deslize o **Nível de luz** para baixo.

## hint:needs-meter

Arraste um **BH1750** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:vcc-not-to-5v

O VCC do medidor precisa ficar na mesma coluna que o pino **5V** da placa.

## hint:gnd-not-to-minus

O GND do medidor precisa ficar na mesma coluna que o fio preto.

## hint:sda-not-on-a4

O SDA do medidor precisa ficar na mesma coluna que o pino **A4** da placa.

## hint:scl-not-on-a5

O SCL do medidor precisa ficar na mesma coluna que o pino **A5** da placa.

## hint:no-reading

A placa não imprimiu nenhuma leitura de luz. Pressione **Executar** e verifique os quatro fios do medidor.

## hint:led-lit

A corrente do LED ainda não está certa.

## hint:light-still-bright

O LED está apagado. Selecione o medidor e reduza o **Nível de luz** abaixo de 50 lx enquanto o Circuito executa.

## deeper:lux-scale

Lux mede quanta luz cai sobre uma superfície. Um quarto escuro tem cerca de 1 lx, uma sala de estar cerca de 100 lx, um escritório cerca de 500 lx e sol forte mais de 50 000 lx. Um LDR dá apenas uma resistência que muda, mas o BH1750 dá um número em unidades reais, calculado dentro do chip.
