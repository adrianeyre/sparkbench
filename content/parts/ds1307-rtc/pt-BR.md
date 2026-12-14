<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **DS1307** é um relógio de tempo real: um chip que conta segundos, minutos, horas, dias, meses e anos, e informa a uma placa a data e a hora por I2C no endereço 0x68. O relógio da própria placa recomeça do zero toda vez que é ligada. Este continua contando.

Fica numa pequena placa azul com um suporte para pilha de botão CR2032. Enquanto a alimentação da placa está ligada, o relógio funciona com VCC. Quando a energia acaba, ele continua pela pilha, então a hora ainda está certa quando você liga de novo. Tire a pilha (desligue **Bateria de moeda instalada**) e a hora se perde a cada queda de energia: o relógio recomeça, parado, em 1 de janeiro de 2000, até um Programa acertá-lo.

No simulador, o relógio começa na data e hora reais quando a Execução começa e conta na velocidade da Execução. Seu pino SQW pode dar uma onda quadrada, 1 Hz para os dois pontos piscando num mostrador. Ele precisa de cerca de 5 V: abaixo de 1,25 vez a tensão da pilha de 3 V (cerca de 3,75 V) ele passa para a pilha e deixa de responder, então uma fonte de 3,3 V não basta.

Serve para relógios, temporizadores e registradores de dados que precisam lembrar a hora quando desligados.
