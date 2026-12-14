<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **placa estilo Pico W** es la placa estilo Pico con wifi añadido. Tiene el mismo chip RP2040, los mismos 40 pines en el mismo orden y la misma lógica de 3,3 V, además de un chip wifi bajo una pequeña cápsula metálica, con su antena impresa en el extremo de la placa.

Su propio LED está conectado al chip wifi, no al RP2040. En MicroPython lo enciendes con `Pin("LED")`; `Pin(25)` no hace nada visible. Mantén las señales de 5 V lejos de sus pines.

Úsala para proyectos de MicroPython o C que hablan por wifi: enviar lecturas de sensores a un servidor y leerlas en otra placa. En Sparkbench la red es una red simulada dentro de tu navegador.
