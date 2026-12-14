<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **HX711** es un amplificador y conversor hecho para celdas de carga. La salida de una celda de carga es diminuta, aproximadamente una milésima de su alimentación a plena carga, así que el HX711 la amplifica 128 veces y la convierte en un número de 24 bits.

Habla con una placa por dos cables propios, no I2C: la placa da pulsos en **SCK** y lee cada bit en **DT**. El canal A (A+ y A−) lee con una ganancia de 128 o 64, y el canal B (B+ y B−) con 32. Hace 10 lecturas por segundo. **E+** y **E−** alimentan el puente de la celda de carga.

Es el corazón de las básculas de cocina, de equipaje y de colmenas.
