<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **JSN-SR04T** é um sensor de distância ultrassônico à prova d'água. Um transdutor vedado, num cabo de 2,5 m, envia uma rajada de som e escuta o eco com o mesmo transdutor; uma placa de controle mede o tempo. Ele usa os mesmos pinos do HC-SR04: um pulso de 10 µs em **Trig** começa uma medição, e **Echo** fica em ALTO durante a ida e a volta do som.

A placa de controle tem quatro pinos: 5V, Trig, Echo e GND, e funciona de 3 V a 5,5 V. Ela mede de cerca de **25 cm a 4,5 m**. Mais perto que 25 cm, o transdutor ainda está vibrando com a própria rajada, então não consegue ouvir o eco: essa é a sua zona cega.

Serve para medir o nível de caixas d'água, sensores de estacionamento de carros e robôs ao ar livre. Num robô na Arena, ele mede a distância real à frente.
