<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **DRV2605** es un chip que hace vibrar un pequeño motor de vibración de distintas formas. Trae 123 efectos incluidos, como clics, zumbidos y pulsos lentos.

Habla por I2C en la dirección 0x5A. Une SDA y SCL a los pines I2C de la placa, con resistencias pull-up.

Elige efectos por número, cárgalos en su secuencia y envía GO. El motor en M+ y M− los reproduce.

Usa la biblioteca Adafruit_DRV2605 en C, o adafruit_drv2605 en Python.
