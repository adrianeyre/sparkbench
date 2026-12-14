## title

Feche a lacuna

## summary

Um jumper de zero ohm é um resistor sem resistência. É um jumper bem-arrumado.

## complete

O jumper ligou o resistor ao LED, e quase nenhuma tensão se perdeu nele. Um jumper de zero ohm é um jumper com cara de resistor. Quem constrói circuitos usa um para cruzar outra trilha, ou para fazer uma ligação que pode cortar depois.

## step:add-resistor

Adicione um **resistor** do fio vermelho até uma coluna vazia. Selecione-o e defina sua **Resistência** como 470 Ω.

## step:add-link

O LED está na placa, mas há uma lacuna entre ele e o resistor. Adicione um **jumper de zero ohm** sobre a lacuna. Uma perna vai na coluna livre do resistor. A outra vai na coluna da perna longa do LED. Pressione **Executar**. O LED acende.

## hint:needs-resistor

Arraste um resistor da gaveta **Peças** para a placa.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:resistor-not-fed

Uma ponta do resistor precisa dividir coluna com o fio vermelho.

## hint:needs-link

Arraste um **jumper de zero ohm** da gaveta **Peças** para a placa.

## hint:link-not-in-place

O jumper precisa ligar a coluna livre do resistor à coluna da perna longa do LED.

## hint:led-current

A corrente do LED ainda não está certa.

## hint:led-dark

O LED está apagado. O jumper alcança o resistor e o LED?

## hint:link-drop

O jumper quase não deve usar tensão. Há mais alguma coisa no caminho?

## deeper:zero-ohm

Um jumper de zero ohm não é bem zero. Ele tem cerca de 0,01 Ω. A 15 mA isso dá 0,15 mV, pequeno demais para importar. Ele aguenta cerca de 2 A antes de falhar.
