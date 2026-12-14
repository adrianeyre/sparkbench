<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **placa ESP32-S3** es una placa microcontroladora rápida construida alrededor del módulo ESP32-S3-WROOM-1. Tiene Wi-Fi y Bluetooth, 44 pines con 20 entradas analógicas y PWM en cada pin GPIO. Funciona a 3,3 V, así que no conectes señales de 5 V directamente a sus pines.

Tiene dos conectores USB-C: uno pasa por un chip USB-serie para subir programas y para el monitor serie, y el otro va directo al USB propio del chip. Su LED RGB en el GPIO 48 es un LED direccionable: fijas su color con código NeoPixel.

Es ancha, así que cubre la mayoría de las filas de un protoboard. Úsala para dispositivos Wi-Fi que necesitan muchas entradas, programados en C o MicroPython.
