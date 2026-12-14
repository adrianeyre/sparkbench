<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **transmissor de 433 MHz** é a metade que envia do link de rádio mais barato que existe. Enquanto o seu Pino DATA está em ALTO, ele envia uma portadora de rádio em 433 MHz; enquanto DATA está em BAIXO, fica em silêncio. Ligar e desligar a portadora assim se chama modulação por chaveamento de amplitude (ASK), ou chaveamento liga-desliga.

É uma pequena placa verde quadrada com três Pinos: DATA, VCC e GND. VCC aceita de 3 a 12 V, e mais volts enviam mais longe. Sua latinha de metal redonda é o ressonador SAW que fixa a frequência. Um fio de 17 cm soldado no ponto ANT (um quarto do comprimento de onda) deixa o alcance muito maior.

Sozinho ele só liga e desliga uma portadora, então uma placa usa a biblioteca RadioHead (`RH_ASK`) para transformar uma mensagem numa rajada de pulsos com um padrão de início e uma soma de verificação. Um receptor de 433 MHz na mesma frequência a escuta. Os mesmos módulos também existem para 315 MHz; um par de 315 MHz não escuta um par de 433 MHz. Servem para campainhas sem fio, interruptores remotos e sinalizadores de sensores simples.
