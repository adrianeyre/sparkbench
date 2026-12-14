<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **contador binario 74HCT393** contiene dos contadores de 4 bits independientes. Cada uno cuenta pulsos en su entrada de reloj en binario, de 0 a 15, y luego vuelve a empezar en 0.

Es un chip de 14 pines con una muesca en el extremo del pin 1. Cada contador tiene una entrada de reloj, un pin de reset que lo devuelve a 0 cuando se pone en alto y cuatro salidas. La cuenta sube cuando el reloj baja de alto a bajo. Los chips HCT funcionan con 5 V y aceptan niveles de señal TTL.

Cada salida va a la mitad de velocidad que la anterior, así que es útil para dividir un reloj.
