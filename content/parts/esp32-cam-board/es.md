<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **placa estilo ESP32-CAM** es una placa Wi-Fi ESP32 de 3,3 V con una pequeña cámara encima. Durante una ejecución eliges la imagen que hay delante de la cámara, y tu Programa de MicroPython la lee con el módulo `camera`, por ejemplo para notar cuándo cambia algo.

Tiene un LED de flash blanco muy brillante en GPIO 4 y una ranura para tarjeta microSD. La ranura usa los GPIO 2, 4 y del 12 al 15, así que esos pines están ocupados cuando se usa una tarjeta. No tiene conector USB propio: una real se programa a través de un adaptador USB-serie en sus pines U0T y U0R.

Úsala para proyectos con cámara: encender una luz cuando aparece alguien, o enviar un mensaje por Wi-Fi. En Sparkbench la red es una red simulada dentro de tu navegador.
