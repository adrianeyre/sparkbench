<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **módulo LoRa** es una radio de largo alcance. Usa un chip como el SX1278 o el RFM95 y reparte cada paquete por una banda ancha en «chirps» que suben, así que hasta una señal diminuta se puede oír: unos pocos kilómetros en campo abierto, con una pila que dura meses. A cambio es lento y solo envía unos cientos de bytes por segundo.

La placa tiene ocho pines: GND, 3.3V, MISO, MOSI, SCK y NSS para SPI, RST para reiniciarlo y DIO0, que pasa a HIGH cuando se ha enviado o ha llegado un paquete. Funciona solo a 3,3 V. La radio está bajo la tapa metálica de blindaje, y el muelle enrollado es su antena.

Dos módulos LoRa solo se oyen cuando comparten cuatro cosas: la frecuencia (como 433 MHz), el factor de dispersión (de 7 a 12: más alto es más lento pero llega más lejos), el ancho de banda (como 125 kHz) y la palabra de sincronización (0x12 a menos que los dos Programas la cambien). La biblioteca `LoRa` en C y el módulo `lora` en Python los ajustan. Va bien para estaciones meteorológicas, sensores en el campo y balizas.
