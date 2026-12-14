<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **módulo de 4 relés** tiene cuatro relés, cada uno con su propia entrada. Permite que una placa conmute lámparas, bombas y otras cargas.

Une VCC a 5 V, GND a GND e IN1 a IN4 a pines de la placa. Las entradas son activas en bajo: pon un pin en LOW y su relé hace clic y se activa. Su LED rojo también se enciende.

Cada relé tiene tres bornes de tornillo. COM está unido a NC cuando el relé está desactivado, y a NO cuando está activado.

Las entradas pasan por optoacopladores. El puente JD-VCC une la alimentación de los relés a VCC. Quítalo y alimenta JD-VCC con sus propios 5 V para mantener los relés separados de la placa.
