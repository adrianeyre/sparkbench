<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **GUVA-S12SD** es un sensor de luz ultravioleta. Su fotodiodo está hecho de nitruro de galio, que solo responde a la luz UV-A y UV-B (de unos 240 a 370 nm), así que las lámparas normales y la luz solar visible no lo engañan. Un amplificador operacional en la placa convierte su diminuta corriente en una tensión.

La placa tiene tres pines: GND, VCC y OUT. Funciona de 2,5 V a 5 V. OUT da unos **0,1 V por cada paso del índice UV**, así que una lectura de 0,5 V significa índice UV 5. Una placa lo lee con `analogRead`; no hay que aprender ninguna biblioteca.

Va bien para medidores del índice UV, recordatorios de crema solar y estaciones meteorológicas.
