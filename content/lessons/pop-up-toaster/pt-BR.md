## title

A torradeira que solta a torrada

## summary

Um corte desliga a torradeira uma vez, quando o pão fica pronto, e continua desligado.

## overview

Uma torradeira não mantém o pão quente. Ela aquece uma vez, para e solta a torrada.

Então o interruptor dela é um **corte**, não um termostato comum. Ele abre uma vez quando está quente o bastante e continua aberto. Não fecha de novo quando a torradeira esfria. Para a próxima fatia, você abaixa a alavanca outra vez.

Chaleiras elétricas funcionam do mesmo jeito. O vapor atinge um disco bimetálico, que vira e desliga a chaleira.

## components

- **Rede elétrica**: 230 V de corrente alternada.
- **Termostato**: a **Ação** dele é **Cortar uma vez**, a 150 °C.
- **Resistência de aquecimento**: 1000 W. Sozinha, chegaria a 250 °C.

## circuit

Toque em **Executar** e selecione a resistência de aquecimento. Ela esquenta rápido.

A 150 °C o corte abre. A resistência começa a esfriar, e o corte continua aberto mesmo depois de ela esfriar. Selecione o termostato para ver os contatos.

Toque em **Executar** de novo para a próxima fatia.

## maths

Se ficasse ligada, a resistência chegaria a {{ heater.maxTemperature : °C }}. Ela corta a {{ thermostat.setTemperature : °C }}. O tempo que isso leva é:

$$ t = τ × ln((T_max − 20) / (T_max − T_cut)) $$

Com um tempo de aquecimento τ de {{ heater.warmUpTime : s }}, isso dá cerca de {{ heater.warmUpTime * 0.83 : s }}. Aumente a temperatura ajustada para uma torrada mais escura.

## deeper:real-toasters

Muitas torradeiras de verdade usam um temporizador, não um termostato. Um pequeno capacitor carrega através de um resistor; quando chega a certa tensão, um eletroímã solta a alavanca e a torrada pula. O botão de tostagem muda o resistor e, portanto, o tempo. Torradeiras antigas usavam uma lâmina bimetálica com sua própria resistência pequena.
