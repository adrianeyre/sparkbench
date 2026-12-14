## title

Ligando cargas grandes

## summary

Um sinal pequeno aciona um relé, e o relé liga uma carga separada.

## overview

Um pino ou um botão só consegue dar pouca corrente. Uma lâmpada, um motor ou um aquecedor precisam de muito mais. Por isso usamos uma **chave que outro circuito controla**.

Há duas maneiras principais.

- Um **transistor** não tem partes móveis. É rápido e pequeno. Mas deixa a corrente passar só em um sentido e tem uma pequena queda de tensão.
- Um **relé** é uma bobina que puxa um contato de metal. Tem uma chave de verdade dentro. Mantém a carga separada do sinal. É mais lento e faz clique.

Aqui um transistor liga a bobina do relé. Os contatos do relé ligam então as luzes. Mostra as duas ideias trabalhando juntas.

## components

- **Fonte CC**: 5 V.
- **Botão de pressão**: o sinal pequeno.
- **Resistor de base**: 4,7 kΩ.
- **Transistor NPN**: liga a bobina do relé.
- **Relé**: a bobina puxa um contato. COM é o contato do meio. NC fica fechado em repouso. NO fecha quando a bobina está ligada.
- **Diodo de roda livre**: sobre a bobina, para segurar o pico.
- **Dois LEDs**: vermelho no NC e verde no NO. Cada um tem um resistor de 330 Ω.

## circuit

Pressione **Executar**. O relé está em repouso, então a luz vermelha está acesa.

Segure o botão. O transistor liga, a bobina recebe corrente e o contato troca. O vermelho apaga e o verde acende.

Solte. O relé volta e o vermelho retorna. Talvez você veja o diodo segurar o pico.

## maths

O botão só precisa carregar a corrente de base:

$$ I_B = (V − 0.7) / R_B $$

Isso dá cerca de {{ (supply.voltage - 0.7) / base-resistor.resistance : A }}. A bobina leva muito mais, cerca de 70 mA. O transistor cobre a diferença.

Os contatos do relé aguentam até 10 A. Então um empurrão pequeno liga uma carga muitas vezes maior do que o botão aguentaria. O circuito da carga também tem seu próprio caminho, separado da bobina.

## deeper:thyristor

Um **tiristor** é uma chave que trava. Um pequeno pulso liga e ele continua ligado até a corrente parar. É usado para cargas grandes, como dimmers de rede elétrica. Este simulador ainda não tem tiristor, então aqui um relé ou um transistor faz o trabalho.
