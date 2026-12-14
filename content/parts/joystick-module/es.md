<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **módulo de joystick** es una palanca para el pulgar en una pequeña placa. Bajo la palanca hay dos potenciómetros de 10 kΩ. Uno es para izquierda y derecha, en VRx. El otro es para abajo y arriba, en VRy.

Cuando la palanca está en el centro, cada salida está a la mitad de la alimentación, así que analogRead da unos 512. Si la empujas del todo, la lectura se acerca a 0 o a 1023.

Pulsa la palanca hacia abajo para unir SW con GND. SW no tiene pull-up, así que usa INPUT_PULLUP.

En el Banco, arrastra la palanca durante una ejecución. Si la sueltas, vuelve al centro por un muelle.
