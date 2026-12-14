<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **placa estilo ESP32-C3** es una placa diminuta de 3,3 V construida alrededor del chip ESP32-C3. A diferencia del ESP32 más grande, tiene un núcleo de procesador RISC-V, Wi-Fi y Bluetooth LE, y su propio USB, con una pequeña antena cerámica en un extremo.

Tiene 13 pines GPIO, y los GPIO 0 a 4 pueden leer tensiones analógicas. El botón BOOT está conectado a GPIO 9, así que tu Programa puede leerlo como un pulsador (pulsado es bajo). Su LED azul está en GPIO 8 y se enciende cuando ese pin está en bajo. Mantén las señales de 5 V lejos de sus pines.

Úsala, en C o MicroPython, para aparatos Wi-Fi pequeños, como un botón de timbre que envía un mensaje a la red. En Sparkbench la red es una red simulada dentro de tu navegador.
