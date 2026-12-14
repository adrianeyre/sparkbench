## title

Ler a tensão de uma bateria

## summary

Um módulo sensor de tensão reduz a tensão de uma bateria para uma placa de 5 V conseguir lê-la. Adicione um aviso de bateria fraca.

## complete

Seu vigia de bateria funciona. Dentro do módulo, dois resistores dividem a tensão da bateria por cinco, então 9 V viram 1,8 V no pino S, que a placa consegue ler em A0. O Programa multiplica por cinco para imprimir a tensão real e acende o LED quando ela cai abaixo de 7,5 V.

## step:add-led

O **módulo sensor de tensão** já está na Bancada, ligado à bateria e ao pino **A0** da placa. Coloque um **LED** vermelho e um resistor de 220 Ω para o aviso. O resistor vai do pino **D13** da placa até a perna longa do LED. A perna curta vai junto do fio preto. Aperte **Executar**. A bateria está nova, então o LED fica apagado.

## step:flatten-the-battery

Selecione a bateria e baixe a **Tensão** dela para 6 V, como se estivesse acabando. A placa imprime a nova tensão e o LED acende.

## tip:flatten-the-battery

Selecione a bateria e depois baixe o Ajuste **Tensão** dela enquanto o circuito executa.

## hint:needs-led

Arraste um **LED** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Tire o Fio que liga os dois.

## hint:s-not-on-a0

O Fio S do módulo deve chegar ao pino **A0** da placa. Ele já está ligado: não o mova.

## hint:led-not-on-d13

O resistor e o LED devem formar uma cadeia do pino **D13** da placa até o fio preto. A perna longa do LED fica virada para o resistor.

## hint:led-dark

O LED está aceso, mas a bateria está nova. Confira as pernas do LED.

## hint:led-lit-early

O LED está aceso, mas a bateria está nova. Confira as pernas do LED.

## hint:no-reading

A placa não imprimiu nenhuma tensão. Aperte **Executar** e espere um instante.

## hint:led-lit

A corrente do LED ainda não está certa.

## hint:battery-still-good

O LED está apagado. Selecione a bateria e baixe a **Tensão** dela abaixo de 7,5 V.

## deeper:divide-by-five

Os dois resistores do módulo são de 30 kΩ e 7,5 kΩ. O pequeno fica com um quinto da tensão. Até 25 V dão até 5 V em S, então o módulo lê até 25 V numa placa de 5 V. Nunca ligue o + de uma bateria direto a um pino de uma placa.
