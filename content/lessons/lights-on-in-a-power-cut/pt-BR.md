## title

Luz na falta de energia

## summary

Uma bateria de reserva carrega pela rede. Quando a rede cai, a bateria mantém as luzes acesas.

## overview

Numa **falta de energia**, a rede cai. Lâmpadas, geladeiras e roteadores param todos.

Uma **bateria de reserva** resolve isso. Enquanto há energia, ela carrega uma bateria grande. A bateria alimenta um **inversor**, que gera energia de rede para as lâmpadas.

Quando a rede cai, nada muda para as lâmpadas. Elas estavam funcionando pela bateria o tempo todo. A bateria só para de ser carregada.

## components

- **Rede elétrica**: 230 V de corrente alternada.
- **Bateria de reserva**: uma bateria de 24 V com carregador. A luz verde dela acende enquanto carrega.
- **Inversor**: transforma a corrente contínua da bateria em energia de rede.
- **Lâmpada**: 60 W.

## circuit

Toque em **Executar**. A lâmpada acende, e a luz verde de carga também.

Selecione a rede elétrica e desmarque **Chave ligada**, como numa falta de energia. A luz de carga apaga, mas a lâmpada continua acesa.

## maths

A lâmpada usa {{ lamp.wattage : W }}. O inversor tem 90 % de eficiência e usa 10 W para si, então a bateria fornece:

$$ P_battery = (P_lamp + 10) / 0.9 = {{ (lamp.wattage + 10) / 0.9 : W }} $$

Uma bateria de 24 V e 100 Ah guarda 2,4 kWh, então pode manter esta lâmpada acesa por muitas horas.

## deeper:ups

O nobreak (UPS) de um computador funciona assim. Um nobreak "online" sempre alimenta a carga pelo inversor, então não há nenhuma interrupção quando a rede cai. Um nobreak "standby", mais barato, alimenta a carga pela rede e passa para o inversor em poucos milissegundos quando a rede cai.
