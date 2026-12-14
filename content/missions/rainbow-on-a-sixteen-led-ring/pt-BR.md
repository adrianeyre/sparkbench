## title

Arco-íris em um anel de 16 LEDs

## summary

Transforme um anel de 16 LEDs endereçáveis em um arco-íris que gira. Um único fio de dados define a cor de cada LED.

## complete

O arco-íris gira. Cada LED passa os dados para o próximo, então um fio alcança os dezesseis. Qualquer peça de LED endereçável funciona do mesmo jeito: só muda o número de LEDs.

## step:add-ring

Uma fonte USB leva 5 V ao trilho vermelho, e a placa pega sua energia dali. A placa tem um Programa em **C** que faz um arco-íris. Selecione a placa para lê-lo.

Coloque o **anel de LED RGB (16 LEDs)**, com um **resistor de 330 Ω** de **D6** até o **DIN** dele. Coloque um **capacitor de 1000 µF** entre os trilhos. Ligue o **VCC** do anel a **+** e o **GND** a **−**.

## step:run-it

Pressione **Executar**. Os dezesseis LEDs acendem, em todas as cores do arco-íris, e as cores giram em volta do anel.

## tip:run-it

Pressione **Executar** e observe o anel.

## hint:needs-ring

Arraste um **anel de LED RGB (16 LEDs)** da gaveta **Peças**.

## hint:ring-not-powered

O anel precisa de **VCC** no trilho vermelho **+** e **GND** no trilho azul **−**.

## hint:needs-capacitor

Coloque um **capacitor de 1000 µF** entre os trilhos: **+** em **+**, **−** em **−**.

## hint:ring-dark

O anel continua apagado. Verifique se o **resistor de 330 Ω** vai de **D6** a **DIN**, e não a **DOUT**. Depois pressione **Executar**.

## deeper:hue

O Programa escolhe uma cor para cada LED pelo matiz dele, um número de 0 a 255 que percorre o círculo de cores. O LED 0 recebe o número inicial e cada LED seguinte recebe 16 a mais. A cada volta, o número inicial avança um pouco, e o arco-íris gira.
