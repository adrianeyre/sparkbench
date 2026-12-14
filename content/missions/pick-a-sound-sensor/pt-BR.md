## title

Escolha um sensor de som

## summary

Um módulo sensor de som levanta sua saída quando ouve um barulho alto. Use-o para piscar um LED com uma palma.

## complete

Sua luz de palma funciona. O microfone do módulo escuta, e OUT fica alto quando o som passa do nível dele. O LED acende enquanto OUT está alto. Um sensor de batida é feito para ouvir uma batida numa superfície e puxa a saída para baixo em vez disso, então o LED dele iria ao contrário.

## step:add-module

Coloque um módulo **sensor de som**. Serve o **Sensor de som** ou o **Módulo sensor de som grande**. O VCC vai junto do fio vermelho, o GND junto do fio preto e o OUT junto do resistor de 330 Ω. Aperte **Executar**. A sala está quieta, então o LED fica apagado.

## step:clap

Selecione o módulo e baixe o **Silêncio** para 10 %, como se alguém batesse palmas. O LED acende.

## tip:clap

Selecione o módulo e depois deslize o **Silêncio** para baixo enquanto o circuito executa.

## hint:needs-module

Arraste um módulo **sensor de som** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Tire o Fio que liga os dois.

## hint:vcc-not-to-plus

O VCC do módulo deve dividir a coluna com o fio vermelho.

## hint:gnd-not-to-minus

O GND do módulo deve dividir a coluna com o fio preto.

## hint:out-not-to-led

O OUT do módulo deve dividir a coluna com o resistor de 330 Ω.

## hint:led-dark

O LED está aceso, mas a sala está quieta. Confira se OUT não está ligado ao fio vermelho.

## hint:led-lit-early

O LED está aceso, mas a sala está quieta. Confira se OUT não está ligado ao fio vermelho.

## hint:led-lit

A corrente do LED ainda não está certa.

## hint:too-quiet

O LED ainda está apagado. Selecione o módulo e baixe o **Silêncio** para 10 %.

## deeper:sensitivity-dial

Um módulo de som de verdade tem um pequeno botão que define o quão alto o som precisa ser. Aqui o Estímulo **Silêncio** representa o nível do som: pouco silêncio significa barulho alto. O sensor de som comuta em 40 %, o grande em 60 % e o sensor de batida em 20 %.
