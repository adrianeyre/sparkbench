<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **módulo IRF520** es un MOSFET en una placa pequeña. Conmuta un motor, una lámpara o una tira de LED.

Une SIG a un pin de la placa y GND a GND. Une tu alimentación a VIN y GND, y la carga a V+ y V−.

El IRF520 necesita unos 5 V en SIG para encenderse del todo. Con una placa de 3,3 V apenas se enciende: solo pasan unos pocos miliamperios y el motor casi no se mueve. Con una placa de 3,3 V, usa mejor un MOSFET de nivel lógico.

Su LED indica cuándo SIG está activado.
