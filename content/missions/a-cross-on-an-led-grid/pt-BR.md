## title

Uma cruz em uma grade de LEDs

## summary

Uma grade 8×8 tem 64 LEDs endereçáveis. Desenhe uma diagonal vermelha e uma azul que formem uma cruz.

## complete

A cruz está desenhada. Os 64 LEDs ficam em uma única cadeia longa que serpenteia de um lado para o outro, então uma de cada duas linhas corre ao contrário. Uma pequena função no programa transforma um x e um y no lugar do LED na cadeia.

## step:add-grid

Uma fonte USB leva 5 V ao trilho vermelho. A placa tem um programa em **C** que desenha duas diagonais. Selecione a placa para lê-lo.

Adicione a **Matriz de LED RGB 8×8**, com um **resistor de 330 Ω** de **D6** até o seu **DIN**. Adicione um **capacitor de 1000 µF** entre os trilhos. Ligue o **VCC** da grade em **+** e o **GND** em **−**.

## step:run-it

Pressione **Executar**. Uma diagonal vermelha e uma azul se cruzam no meio. Dezesseis LEDs acendem.

## tip:run-it

Pressione **Executar** e observe a grade.

## hint:needs-grid

Arraste uma **Matriz de LED RGB 8×8** da gaveta **Peças**.

## hint:grid-not-powered

A grade precisa de **VCC** no trilho vermelho **+** e de **GND** no trilho azul **−**.

## hint:needs-capacitor

Adicione um **capacitor de 1000 µF** entre os trilhos: **+** em **+**, **−** em **−**.

## hint:grid-dark

A grade está escura. Confira se o **resistor de 330 Ω** vai de **D6** a **DIN**, e não a **DOUT**. Depois pressione **Executar**.

## deeper:snake

Ligar a cadeia como uma serpente economiza fios longos: o fim de uma linha fica bem ao lado do começo da próxima. O custo está no programa. Nas linhas ímpares o número do LED vai da direita para a esquerda, então a função conta de trás para frente a partir do fim da linha.
