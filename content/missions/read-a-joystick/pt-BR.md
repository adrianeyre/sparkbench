## title

Leia um joystick

## summary

Um joystick de polegar são dois potenciômetros e um botão. Uma placa lê onde a alavanca está.

## complete

A placa leu sua alavanca. Em repouso, cada eixo fica perto do meio, cerca de 512. Empurrada até uma ponta, ela lê cerca de 1023. A alavanca são dois potenciômetros, um para esquerda e direita e outro para cima e baixo. Apertar a alavanca para dentro é um botão.

## step:add-stick

Uma placa **microcontrolador** com um LED vermelho e um verde está na placa. Adicione um **joystick**. Ligue os pinos VRx e VRy dele aos pinos A0 e A1 da placa, e o pino SW ao pino 2. Ligue o pino **+5V** dele ao pino 5V da placa, e o pino GND ao fio preto.

## step:press-stick

Pressione **Executar** e abra o **Monitor Serial**. A placa imprime X e Y, ambos perto de 512. Selecione o joystick e use **Pressionar e segurar**. A placa acrescenta a palavra “pressed”.

## tip:press-stick

Pressione **Executar**. Abra o **Monitor Serial**. Aperte a alavanca para dentro.

## hint:needs-stick

Arraste um **joystick** da gaveta **Peças** para a bancada.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:vrx-not-on-a0

O VRx do joystick precisa estar ligado ao pino A0 da placa.

## hint:vry-not-on-a1

O VRy do joystick precisa estar ligado ao pino A1 da placa.

## hint:sw-not-on-pin

O SW do joystick precisa estar ligado ao pino 2 da placa.

## hint:vcc-not-on-5v

O pino +5V do joystick precisa estar ligado ao pino 5V da placa.

## hint:gnd-not-to-minus

O pino GND do joystick precisa estar ligado ao fio preto.

## hint:press-not-seen

A placa não viu o aperto. Pressione **Executar**, depois selecione o joystick e use **Pressionar e segurar**. Confira os cinco fios.

## deeper:two-pots

Cada eixo é um potenciômetro de 10 kΩ com a alavanca no cursor. Centralizado, o cursor fica na metade da tensão de alimentação, então a placa lê cerca de 512 de 1023. Empurre a alavanca para um lado e a tensão sobe. Empurre para o outro e ela cai.
