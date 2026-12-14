## title

Servos em uma placa driver

## summary

Um PCA9685 cria os pulsos para até 16 servos com apenas dois fios I2C. Adicione um, depois um servo contínuo.

## complete

A placa só fala com o PCA9685 por dois fios. O PCA9685 então cria os pulsos do servo sozinho. Um servo normal vai para o ângulo que o pulso dele diz. Um servo contínuo usa o mesmo pulso como velocidade: 1,5 ms o para, mais longo gira para um lado, mais curto gira para o outro.

## step:add-driver

Adicione um **driver PCA9685**. Os pinos SDA e SCL vão aos pinos A4 e A5 da placa. O VCC vai ao 5V da placa e o GND junto ao fio preto. O pino V+ vai junto ao fio vermelho: os servos tiram a energia de V+. O pino PWM0 vai à perna de sinal do servo.

## step:add-wheel

Adicione um **servo de rotação contínua**. A perna de sinal vai ao pino **PWM1** do driver. A perna vermelha vai junto ao fio vermelho e a perna escura junto ao fio preto. Pressione **Executar**: o servo balança, e a roda gira, depois para.

## hint:needs-driver

Arraste um **driver PCA9685** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:sda-not-on-pin

O SDA do driver precisa estar na mesma coluna que o pino A4 da placa.

## hint:scl-not-on-pin

O SCL do driver precisa estar na mesma coluna que o pino A5 da placa.

## hint:vplus-not-to-plus

O V+ do driver precisa estar na mesma coluna que o fio vermelho.

## hint:pwm0-not-on-servo

O PWM0 do driver precisa estar na mesma coluna que a perna de sinal do servo.

## hint:needs-wheel

Arraste um **servo de rotação contínua** da gaveta **Peças**.

## hint:signal-not-on-pwm1

A perna de sinal da roda precisa estar na mesma coluna que o PWM1 do driver.

## hint:wheel-not-to-plus

A perna de alimentação da roda precisa estar na mesma coluna que o fio vermelho.

## hint:wheel-current

O servo contínuo ainda não puxa a corrente certa.

## hint:wheel-still

A roda não gira. Confira as três pernas: sinal em PWM1, alimentação no vermelho, terra no preto.

## deeper:two-wires

I2C é um jeito de chips conversarem por dois fios, SDA para dados e SCL para o clock. O PCA9685 escuta em um endereço, 0x40 aqui. A placa diz a ele que largura de pulso criar em cada um dos 16 canais. Isso libera os pinos da própria placa.

## deeper:continuous-servo

Dentro de um servo contínuo, a realimentação da posição foi cortada. Ele não consegue achar um ângulo. Então o pulso define a velocidade: 1,5 ms é parado, 2 ms é velocidade máxima para um lado e 1 ms é velocidade máxima para o outro.
