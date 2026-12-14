## title

Um PTC corta a corrente

## summary

Um termistor PTC faz o oposto de um NTC: fica mais resistente quando esquenta. Use-o para proteger um LED.

## complete

Sua proteção funciona. Um PTC frio tem só 1 kΩ, então o LED puxa cerca de 5 mA. Quando o PTC esquenta até 100 °C, a resistência sobe para mais de 5 kΩ e a corrente cai para cerca de 1 mA. É assim que um PTC protege um circuito: mais calor significa menos corrente, então ele esfria de novo.

## step:add-ptc

Adicione um **termistor PTC**. Uma perna vai junto ao fio vermelho e a outra junto ao resistor de 470 Ω. Pressione **Executar**. Ele está frio, então o LED brilha.

## step:heat-it

Selecione o PTC e aumente a **Temperatura** para 100 °C. A resistência dele sobe, então a corrente do LED cai para menos de 2 mA.

## tip:heat-it

Selecione o termistor PTC e depois deslize a **Temperatura** para cima enquanto o Circuito está rodando.

## hint:needs-ptc

Arraste um **termistor PTC** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:ptc-not-in-loop

O PTC, o resistor e o LED devem formar um único laço do fio vermelho até o fio preto.

## hint:led-glow

A corrente do LED ainda não está certa.

## hint:led-dim

O LED está fraco ou apagado. Confira se o PTC está no laço e não é um Fio.

## hint:led-weak

A corrente do LED ainda não está baixa o bastante.

## hint:ptc-still-cool

A corrente ainda está alta. Selecione o PTC e aumente a **Temperatura** para 100 °C.

## deeper:ptc-fuse

Muitas peças PTC são fusíveis rearmáveis. Corrente demais as esquenta, a resistência delas dispara e a corrente cai para um fiozinho. Quando a falha some e a peça esfria, ela funciona de novo. O PTC simulado aqui sobe de 1 kΩ a 25 °C para cerca de 5 kΩ a 100 °C.
