## title

Uma chocadeira a 37 °C

## summary

Ovos precisam ficar a 37 °C para chocar. Um termostato mantém uma pequena resistência exatamente ali.

## overview

Uma galinha choca os ovos para mantê-los a cerca de 37 °C. Uma **chocadeira** faz o mesmo com uma resistência de aquecimento e um termostato.

A resistência é pequena: só 100 W. Sozinha, aqueceria a caixa até 60 °C, quente demais. O termostato a desliga logo acima de 37 °C e liga de novo logo abaixo.

O diferencial do termostato também é pequeno, 1 °C, então os ovos ficam a menos de um grau de 37 °C.

## components

- **Rede elétrica**: 230 V de corrente alternada.
- **Termostato**: ajustado em 37 °C, com diferencial de 1 °C.
- **Resistência de aquecimento**: 100 W. Ela esquenta rápido, e então o termostato a segura.

## circuit

Toque em **Executar** e selecione a resistência de aquecimento. Ela esquenta até 37 °C e depois fica perto disso.

Selecione o termostato e veja os contatos abrirem e fecharem. Cada vez que abrem, a resistência esfria um pouco. Cada vez que fecham, ela esquenta de novo.

Aumente o **Diferencial** do termostato. A temperatura oscila mais, mas ele clica menos vezes.

## maths

O termostato mantém a resistência entre:

$$ T_low = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

$$ T_high = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

A resistência é de {{ heater.power : W }}. Ela fica ligada só em parte de cada ciclo, então a potência média é menor.

## deeper:duty-cycle

A parte do tempo em que a resistência fica ligada se chama ciclo de trabalho. Perto de 37 °C ela esquenta em direção a 60 °C, mas esfria em direção a 20 °C, então fica ligada cerca de 17 partes em 40: uns 40 % do tempo. A potência média fica então em cerca de 40 W. Chocadeiras melhores usam um controlador proporcional que ajusta a potência suavemente em vez de ligar e desligar.
