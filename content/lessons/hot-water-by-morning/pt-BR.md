## title

Água quente pela manhã

## summary

Um interruptor horário liga o boiler durante a noite, para a água estar quente quando você acordar.

## overview

Muitas casas aquecem a água num reservatório com uma **resistência de imersão**: uma grande resistência de aquecimento dentro da água.

A energia pode ser mais barata à noite. Então um **interruptor horário** liga o boiler tarde da noite e desliga antes da manhã. O reservatório mantém a água quente até você precisar.

Um interruptor horário é um relógio com contatos. Ele fecha os contatos no **horário de ligar** e abre no **horário de desligar**, todos os dias.

## components

- **Rede elétrica**: 230 V de corrente alternada.
- **Interruptor horário**: liga depois de 5 segundos e desliga depois de 25 segundos.
- **Resistência de aquecimento**: 3000 W, como uma resistência de imersão. Ela aquece a água até 80 °C.

## circuit

Toque em **Executar**. O relógio da simulação começa à meia-noite. Aqui cada segundo representa um tempo muito maior numa noite de verdade.

Nos primeiros 5 segundos a água continua fria. Depois o interruptor horário fecha e a água esquenta. Aos 25 segundos ele abre e a água esfria devagar.

Selecione o interruptor horário e mude os horários **Liga às** e **Desliga às**.

## maths

O boiler fica ligado por:

$$ t_on = {{ timer.offTime - timer.onTime : s }} $$

Um boiler de 3000 W usa 3 kW. Em energia, isso é 3 kWh para cada hora ligado:

$$ E = P × t $$

## deeper:off-peak

Tarifas noturnas cobram menos pela energia usada à noite, quando a demanda é baixa. O interruptor horário costuma ser ajustado para algumas horas antes do amanhecer. Um reservatório bem isolado perde só alguns graus por dia, então a água aquecida às 4 da manhã ainda está quente à noite. Muitos reservatórios também têm um termostato, que desliga a resistência quando a água chega a cerca de 60 °C.
