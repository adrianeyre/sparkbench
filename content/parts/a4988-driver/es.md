<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **controlador de motor paso a paso A4988** es una placa pequeña que maneja un motor paso a paso bipolar como el NEMA 17. Cada pulso en STEP mueve el motor un paso, y DIR decide en qué sentido.

MS1, MS2 y MS3 eligen los micropasos: pasos completos, medios, cuartos, octavos o dieciseisavos, para un movimiento más suave. Un pequeño ajuste fija el límite de corriente para proteger el motor. La lógica se alimenta por VDD y el motor por VMOT, de 8 a 35 V. Encender la alimentación del motor sin la de la lógica es un error.

Es el controlador de muchas impresoras 3D y máquinas CNC.
