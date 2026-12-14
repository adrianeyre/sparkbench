<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **sensor de pulso** é um pequeno disco redondo com um LED verde e um sensor de luz lado a lado. Aperte a ponta de um dedo nele e a luz verde entra na pele; a cada batida do coração, o sangue no dedo incha um pouquinho e absorve mais luz, então menos luz volta para o sensor.

Seu fio de sinal (S) dá uma tensão analógica que fica na metade da alimentação quando não há nada nele, e sobe e desce cerca de um terço da alimentação quando há um dedo: uma subida rápida a cada batida, uma descida mais lenta e um pequeno calombo (o entalhe dicrótico) quando a válvula do coração se fecha. Ele é ligado com três fios: S, + (3 a 5 V) e −. Leia S com analogRead cerca de 50 vezes por segundo e conte os picos para calcular os batimentos por minuto.

Serve para monitores de batimentos cardíacos e projetos de atividade física. Serve só para aprender, não para uso médico.
