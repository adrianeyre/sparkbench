## title

Áreas de toque em um teclado

## summary

Um MPR121 sente um dedo perto de qualquer uma de doze áreas, sem nenhuma peça móvel. Uma placa lista as áreas que você toca.

## complete

Seu teclado de toque funciona. O chip MPR121 sente a pequena mudança em cada área quando um dedo se aproxima. A placa pergunta a ele por I2C quais áreas estão sendo tocadas, imprime o número de cada uma e acende o LED enquanto qualquer área estiver tocada.

## step:add-led

O **teclado de toque (MPR121)** já está na Bancada, ligado à placa: VCC a **3V3**, SDA a **A4** e SCL a **A5**. Coloque um **LED** vermelho e um resistor de 220 Ω para mostrar um toque. O resistor vai do pino **D13** da placa até a perna longa do LED. A perna curta vai perto do fio preto.

## step:touch-a-pad

Pressione **Executar**. Selecione o teclado e pressione **Área de toque 5**. A placa imprime que a área foi tocada, e o LED acende.

## tip:touch-a-pad

Pressione **Executar**, depois selecione o teclado e pressione **Área de toque 5**.

## hint:needs-led

Arraste um **LED** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:keypad-sda-not-on-a4

O Fio SDA do teclado precisa chegar ao pino **A4** da placa. Ele já está ligado: não o mova.

## hint:led-not-on-d13

O resistor e o LED precisam formar uma cadeia do pino **D13** da placa até o fio preto. A perna longa do LED fica voltada para o resistor.

## hint:no-touch

A placa não viu nenhum toque. Pressione **Executar**, depois pressione **Área de toque 5**.

## hint:led-lit

A corrente do LED ainda não está certa.

## hint:no-touch-seen

O LED está apagado. Pressione **Executar**, selecione o teclado e pressione **Área de toque 5**.

## deeper:capacitive-touch

Um dedo perto de uma área adiciona um pouquinho de capacitância a ela. O MPR121 carrega e descarrega cada área muitas vezes por segundo e percebe a mudança. Nada precisa ser pressionado, e a área pode ficar atrás de uma camada fina de plástico.
