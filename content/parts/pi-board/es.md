<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **ordenador de placa única tipo Pi** es un ordenador pequeño pero completo, construido alrededor del chip BCM2711. Aquí ejecuta un programa de Python tras un breve arranque.

Se coloca junto al protoboard. Sus pines del conector funcionan a 3,3 V y usan números BCM, así que GPIO 17 es LED(17) en el código. También tiene un conector USB que puedes unir al de otra placa.

Úsalo para ejecutar Python que maneja LED, pulsadores y motores con la biblioteca gpiozero, y para hablar con una placa microcontroladora por USB usando serie.
