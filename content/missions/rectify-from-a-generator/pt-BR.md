## title

Retifique e suavize

## summary

Um gerador de funções oscila nos dois sentidos. Uma ponte retificadora e um capacitor o transformam em uma tensão constante.

## complete

A ponte fez a oscilação do gerador fluir em um só sentido, e o capacitor preencheu as lacunas entre as corcovas. Só sobra uma pequena ondulação, então o LED brilha de forma constante.

## step:add-bridge

A fonte é um **gerador de funções**. A tensão dele oscila entre + e − 50 vezes por segundo. Adicione uma **ponte retificadora**. As duas pernas **~** vão aos fios vermelho e preto. A perna **+** vai ao resistor.

## step:add-led

Adicione o **LED** do resistor até a perna **−** da ponte, perna longa perto do resistor. Pressione **Executar**. Ele acende, mas pisca um pouco, 100 vezes por segundo.

## step:add-capacitor

Adicione um **capacitor eletrolítico** entre as pernas **+** e **−** da ponte. A perna longa, marcada com **+**, vai à perna **+** da ponte. Defina sua **Capacitância** como 470 µF. Pressione **Executar**. A tensão agora se mantém alta entre as corcovas.

## hint:needs-generator

A fonte deve ser um gerador de funções. Deixe como está.

## hint:needs-bridge

Arraste uma ponte retificadora da gaveta **Peças** para a placa.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:ac-not-joined

As duas pernas marcadas com ~ recebem a tensão oscilante: uma ao fio vermelho, uma ao fio preto.

## hint:dc-not-to-resistor

A perna + da ponte precisa dividir coluna com o resistor.

## hint:led-not-in-place

O LED vai do resistor até a perna − da ponte: perna longa perto do resistor.

## hint:keep-running

Deixe o **Executar** funcionando por um momento.

## hint:led-dark

O LED continua apagado. Ele está do lado certo?

## hint:needs-capacitor

Arraste um capacitor eletrolítico da gaveta **Peças** para a placa.

## hint:capacitor-not-in-place

O capacitor vai entre as pernas + e − da ponte, com a perna + perto da perna + da ponte.

## hint:not-smooth

A tensão ainda cai muito entre as corcovas. O capacitor está no lugar?

## deeper:ripple

Sem o capacitor, a saída da ponte cai a zero 100 vezes por segundo. O capacitor guarda carga em cada pico e a devolve nas lacunas. Um capacitor maior dá uma ondulação menor. Uma ponte perde cerca de 1,4 V, porque dois diodos conduzem a cada vez.
