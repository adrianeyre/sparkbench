## title

Painéis solares no telhado

## summary

Um painel no telhado alimenta um inversor, que acende as lâmpadas de uma casa. O painel precisa fornecer mais potência do que elas usam.

## overview

Painéis solares num telhado ficam voltados para o sol. Cada um dá até cerca de 300 W com sol pleno. Um **inversor** transforma a corrente contínua deles em energia de rede para a casa.

O inversor não é perfeito. Ele perde um pouco de potência como calor e usa um pouco para funcionar. Então os painéis precisam fornecer mais do que as lâmpadas e o resto usam.

Quando o sol se esconde atrás de uma nuvem, os painéis fornecem menos. Casas reais também estão ligadas à rede, que completa a diferença.

## components

- **Painel solar**: 300 W com sol pleno.
- **Inversor**: cerca de 90 % de eficiência, e usa 10 W para si.
- **Duas lâmpadas**: uma de 100 W na cozinha e uma de 60 W no corredor.

## circuit

Toque em **Executar**. As duas lâmpadas acendem. Selecione o painel solar para ver sua tensão e corrente.

Deslize a **Luz do sol** para baixo devagar. No começo as lâmpadas continuam acesas. Quando o painel não consegue mais fornecer potência suficiente, sua tensão cai e o inversor desliga.

## maths

As lâmpadas usam {{ kitchen.wattage + hall.wattage : W }}. O inversor acrescenta 10 W e tem 90 % de eficiência, então o painel precisa fornecer:

$$ P_panel = (P_lamps + 10) / 0.9 = {{ (kitchen.wattage + hall.wattage + 10) / 0.9 : W }} $$

O simulador mede {{ P(panel) }} saindo do painel.

## deeper:mppt

Um painel dá sua maior potência numa única tensão, aqui cerca de 31 V: seu ponto de máxima potência. Inversores reais ajustam a tensão de entrada o tempo todo para encontrar esse ponto quando a luz muda. Isso se chama MPPT, rastreamento do ponto de máxima potência. Painéis de telhado costumam ser ligados em fileiras de dez ou mais, então o inversor vê algumas centenas de volts.
