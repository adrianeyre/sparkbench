<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **receptor de 433 MHz** é a metade que escuta do link de rádio de 433 MHz. Quando um transmissor de 433 MHz na mesma frequência envia, o receptor copia os pulsos dele para o seu Pino DATA, então a placa que recebe vê os mesmos ALTOS e BAIXOS que a placa que enviou fez.

É uma placa verde comprida com quatro Pinos: VCC, DATA, DATA e GND (os dois Pinos DATA estão ligados entre si). Ele precisa de 5 V: abaixo de cerca de 4,5 V, não escuta nada. Sua bobina verde com o núcleo de latão faz a sintonia, e o chip LM358 transforma o fraco sinal de rádio em níveis lógicos limpos. Um fio de 17 cm no furo ANT ajuda.

Quando nada está enviando, o receptor aumenta o ganho ao máximo e DATA tagarela com ruído aleatório. É por isso que um Programa usa a biblioteca RadioHead (`RH_ASK`): ela espera por um padrão de início, decodifica a mensagem e confere a soma, então o ruído é ignorado. O transmissor e o receptor precisam usar a mesma velocidade, como 2000 bits por segundo. Serve para campainhas, controles remotos e sinalizadores de sensores.
