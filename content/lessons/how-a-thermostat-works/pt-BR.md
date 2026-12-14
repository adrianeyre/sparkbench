## title

Como funciona um termostato

## summary

Um termostato desliga um aquecedor quando está quente o bastante, e liga de novo quando esfria.

## overview

Um aquecedor sozinho só fica cada vez mais quente. Um **termostato** impede isso. Ele é um interruptor que sente a temperatura.

Dentro dele há uma **lâmina bimetálica**: dois metais colados. Um metal dilata mais que o outro quando esquenta, então a lâmina se curva. Quando ela se curva o bastante, afasta os contatos e o aquecedor desliga. Quando esfria, ela se endireita e os contatos fecham de novo.

Assim o aquecedor liga e desliga com cliques, e a temperatura fica perto da **temperatura ajustada**.

## components

- **Rede elétrica**: 230 V de corrente alternada, com fase marrom e neutro azul.
- **Termostato**: ajustado em 60 °C. Ele fica sobre a resistência, então sente a temperatura dela.
- **Resistência de aquecimento**: 1000 W. Sozinha, chegaria a 100 °C.

## circuit

Toque em **Executar** e selecione a resistência de aquecimento. Veja a temperatura subir.

Perto de 60 °C o termostato abre e a resistência esfria um pouco. Depois ele fecha e a resistência esquenta de novo. Selecione o termostato para ver os contatos.

Mude a **Temperatura ajustada** para 40 °C. Agora a resistência se mantém perto de 40 °C.

## maths

A resistência esquenta rápido no começo, depois mais devagar. Se ficasse ligada, chegaria a {{ heater.maxTemperature : °C }}. Depois de um tempo t ela está a:

$$ T = T_max − (T_max − 20) / e^(t / τ) $$

τ é o seu **tempo de aquecimento**, {{ heater.warmUpTime : s }}. O termostato abre na temperatura ajustada mais metade do diferencial, e fecha nela menos metade:

$$ T_open = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

$$ T_close = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:hysteresis

A diferença entre os dois pontos de comutação se chama **diferencial**, ou histerese. Sem ela, os contatos ficariam batendo muitas vezes por segundo exatamente na temperatura ajustada e se desgastariam. Um diferencial maior dá menos cliques, mas uma oscilação maior de temperatura. Termostatos de ambiente usam cerca de 0,5 °C; o de um forno, talvez 10 °C.
