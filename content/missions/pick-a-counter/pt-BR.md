## title

Escolha um contador binário

## summary

Um contador binário conta as batidas de um clock e mostra a contagem em quatro LEDs.

## complete

O contador somou um a cada batida. Os quatro LEDs mostram a contagem em binário, 1, 2, 4 e 8. O 74HC393, o 74HCT393 e o 74LS393 contam do mesmo jeito.

## step:add-chip

Um temporizador 555 faz um clock lento, cerca de duas batidas por segundo. Adicione um chip **contador binário** sobre o vão central, ao lado. Qualquer um serve: um 74HC393, um 74HCT393 ou um 74LS393.

## step:add-leds

Adicione os quatro **LEDs**, cada um com seu **resistor** de 330 Ω, das quatro saídas do contador até o lado −. Pressione **Executar**. O LED verde, o bit mais baixo, pisca a cada batida. Os outros piscam mais devagar.

## hint:needs-chip

Arraste o chip contador da gaveta **Peças** para o vão central.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:needs-leds

Arraste quatro LEDs da gaveta **Peças**.

## hint:keep-running

Deixe funcionando por alguns segundos para ver os LEDs piscarem.

## hint:never-on

Um LED ainda não acendeu. Confira para que lado cada LED está virado.

## hint:never-off

Um LED fica aceso. Confira se cada um liga na sua própria saída do contador.

## deeper:binary

Cada saída muda com metade da velocidade da anterior. Leia os LEDs como 1, 2, 4 e 8 e o padrão conta de 0 a 15, depois começa de novo.
