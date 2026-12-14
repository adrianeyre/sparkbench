<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **placa estilo Pico 2** es la sucesora más rápida de la placa estilo Pico. Tiene el chip RP2350, los mismos 40 pines en el mismo orden y la misma lógica de 3,3 V, así que un circuito hecho para la Pico también funciona aquí. Su propio LED está en GP25.

Su gran diferencia es que la mayoría de los pines GPIO toleran 5 V: una señal de 5 V de un sensor puede entrar directamente en un pin sin dañarlo. Los pines analógicos GP26, GP27 y GP28 no, así que mantén los 5 V lejos de ellos. Sus salidas siguen siendo de 3,3 V.

Úsala para proyectos en MicroPython o C que necesitan más velocidad, o que leen sensores de 5 V, como el eco de un sensor de distancia por ultrasonidos.
