<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **DRV8833** é uma placa pequena com duas pontes H. Ele aciona dois motores CC pequenos, ou um motor de passo, de 2,7 V a 10,8 V.

Cada motor tem duas entradas. Uma em nível alto e outra em nível baixo gira o motor num sentido. Troque as duas e ele gira no outro sentido. As duas em nível baixo deixam o motor girar solto, e as duas em nível alto o freiam.

Para controlar a velocidade, mande PWM numa entrada e mantenha a outra em nível baixo.

EEP precisa estar em nível alto, senão o chip dorme. Cada saída dá até cerca de 1,5 A.
