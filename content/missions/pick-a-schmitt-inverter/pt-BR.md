## title

Escolha um inversor Schmitt

## summary

Qualquer inversor Schmitt, um resistor e um capacitor fazem um pisca estável.

## complete

O inversor Schmitt faz um clock. O capacitor carrega pelo resistor até a porta virar, depois descarrega por ele até a porta virar de volta. O 74HCT14, o 74LS14 e o CD40106 fazem isso.

## step:add-chip

Um **LED** amarelo já está na saída da porta. Coloque um chip **inversor Schmitt** sobre o vão do meio, perto do LED. Qualquer um serve: um 74HCT14, um 74LS14 ou um CD40106.

## step:add-timing

Coloque um **resistor** de 47 kΩ da saída da porta de volta à entrada dela. Depois coloque um **capacitor** de 10 µF da entrada ao lado −, com a perna + na entrada. Aperte **Executar** e veja o LED piscar.

## hint:needs-gate

Arraste o chip inversor Schmitt da gaveta **Peças** para o vão do meio.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Tire o Fio que liga os dois.

## hint:needs-resistor

Arraste um resistor da gaveta **Peças**.

## hint:needs-capacitor

Arraste um capacitor da gaveta **Peças**.

## hint:cap-not-on-input

A perna + do capacitor deve ligar à entrada da porta (pino 1).

## hint:cap-minus

A perna − do capacitor deve ligar ao lado −.

## hint:keep-running

Deixe executando por alguns segundos para ver piscar.

## hint:never-on

O LED ainda não acendeu. Confira para que lado ele está virado e se o chip tem alimentação.

## hint:never-off

O LED fica aceso. O capacitor está em 10 µF e o resistor em 47 kΩ, e o resistor liga a saída à entrada?

## deeper:hysteresis

Cada porta Schmitt tem dois níveis de comutação, com um intervalo entre eles. Esse intervalo evita que a saída trema. É o que deixa uma porta, um resistor e um capacitor fazerem uma batida limpa. Valores maiores dão um pisca mais lento.
