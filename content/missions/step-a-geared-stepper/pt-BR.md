## title

Faça um motor de passo com redução andar

## summary

Um pequeno motor de passo 28BYJ-48 precisa de mais corrente do que um pino da placa fornece. Uma placa driver ULN2003 faz os passos para você.

## complete

Seu motor de passo dá uma volta completa, depois meia volta de volta. A placa envia quatro pinos em um padrão. O driver ULN2003 reforça cada um, para que as bobinas do motor recebam corrente suficiente. Os quatro LEDs do driver acendem em sequência enquanto o motor anda. As engrenagens dentro do motor transformam 2048 passos em uma volta do eixo.

## step:add-driver

Coloque uma **placa driver ULN2003**. Os pinos IN1 a IN4 dela vão aos pinos 8, 9, 10 e 11 da placa. O pino VCC dela vai perto do fio vermelho e o pino GND perto do fio preto.

## step:add-motor

Coloque um **motor de passo 28BYJ-48**. Os quatro fios de bobina dele vão aos quatro pinos de saída do driver: azul, rosa, amarelo e laranja. O fio vermelho dele vai ao trilho +. Pressione **Executar**: o motor dá uma volta, depois meia volta de volta.

## hint:needs-driver

Arraste uma **placa driver ULN2003** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:in1-not-on-pin

O IN1 do driver precisa ficar na mesma coluna que o pino 8 da placa.

## hint:in4-not-on-pin

O IN4 do driver precisa ficar na mesma coluna que o pino 11 da placa.

## hint:vcc-not-to-plus

O VCC do driver precisa ficar na mesma coluna que o fio vermelho.

## hint:gnd-not-to-minus

O GND do driver precisa ficar na mesma coluna que o fio preto.

## hint:needs-motor

Arraste um **motor de passo 28BYJ-48** da gaveta **Peças**.

## hint:red-not-to-plus

O fio vermelho do motor precisa se ligar ao trilho +.

## hint:blue-not-on-driver

O fio azul do motor precisa ficar na mesma coluna que o OUT4 do driver.

## hint:orange-not-on-driver

O fio laranja do motor precisa ficar na mesma coluna que o OUT1 do driver.

## hint:program-silent

Pressione **Executar** e espere um momento até a placa iniciar o Programa dela.

## deeper:why-a-driver

Cada bobina deste motor puxa cerca de 100 mA. Um pino da placa dá cerca de 20 mA, então não consegue fazer o trabalho sozinho. O ULN2003 tem sete chaves de transistor Darlington. Cada uma deixa uma corrente minúscula de pino ligar uma corrente grande de bobina. Os LEDs pequenos na placa mostram quais bobinas estão ligadas.

## deeper:gearing

O motor de passo precisa de 32 passos para dar uma volta. Uma caixa de engrenagens por dentro reduz isso 64 vezes. Então o eixo precisa de 2048 passos para uma volta. Ele gira devagar, mas com boa força.
