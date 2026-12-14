<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **INMP441** es un micrófono MEMS digital en una pequeña placa redonda. En lugar de una tensión, envía muestras de sonido de 24 bits a una placa por el bus I2S: la placa controla SCK (el reloj de bits) y WS (qué hueco, izquierdo o derecho), y el micrófono responde por SD.

Sus pines son L/R, WS, SCK, SD, VDD y GND. Con L/R a GND (o al aire) envía en el hueco izquierdo; con L/R a VDD, en el derecho. Funciona solo con 1,8–3,3 V: 5 V lo dañan. Léelo con la biblioteca I2S en C o con machine.I2S en MicroPython, en una placa con I2S como el ESP32.

Ajusta el **Nivel de sonido** (dB) y el **Tono del sonido** durante una ejecución: al leer las muestras los verás. El simulador nunca usa el micrófono de tu ordenador.
