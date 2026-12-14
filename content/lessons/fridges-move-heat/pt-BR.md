## title

Como a geladeira move o calor

## summary

Uma geladeira bombeia calor para fora do gabinete. O termostato mantém a bomba funcionando enquanto o interior estiver quente demais.

## overview

Uma geladeira não produz frio. Ela **move calor**. Uma bomba, o **compressor**, empurra um gás especial por um circuito de tubos.

Dentro da geladeira, o gás se expande e esfria, então absorve calor. Fora, atrás, o compressor o comprime e ele esquenta, então libera o calor. É por isso que a parte de trás da geladeira é quente.

Um **ar-condicionado** é a mesma máquina: move calor do seu quarto para fora.

O termostato da geladeira funciona ao contrário do de um aquecedor. Ele fecha quando está **quente demais**, para o compressor funcionar, e abre quando está frio o bastante.

## components

- **Rede elétrica**: 230 V de corrente alternada.
- **Termostato**: a **Ação** dele é **Manter frio**, ajustado em 4 °C. A **Temperatura** dele é o ar dentro da geladeira.
- **Lâmpada**: acesa enquanto o compressor estaria funcionando.

## circuit

Toque em **Executar**. A geladeira ainda está na temperatura ambiente, então o termostato está fechado e a lâmpada acende: o compressor está funcionando.

Selecione o termostato e deslize a **Temperatura** para 2 °C. Os contatos abrem e a lâmpada apaga: o compressor para. Deslize até 6 °C e ele volta a funcionar.

## maths

O termostato liga o compressor a:

$$ T_on = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

e o desliga a:

$$ T_off = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:heat-pumps

Uma geladeira é uma bomba de calor. Mover calor gasta menos energia do que produzi-lo: uma boa bomba de calor move 3 ou 4 joules de calor para cada joule de eletricidade. Ao contrário, a mesma máquina pode aquecer uma casa tirando calor do ar frio ou do solo lá fora. Essa razão se chama COP, coeficiente de desempenho.
