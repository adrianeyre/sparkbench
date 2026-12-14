<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **MAX31865** lee una sonda **PT100**: un fino hilo de platino cuya resistencia es de 100 Ω a 0 °C y sube unos 0,39 Ω por cada grado. El chip hace pasar una pequeña corriente por la sonda, la compara con una resistencia de referencia precisa de 430 Ω y luego envía la proporción por SPI como un número de 15 bits. Eso es preciso hasta una fracción de grado, de −200 a 550 °C.

La placa tiene VIN, GND, 3V3 (la salida de su propio regulador), CLK, SDO, SDI y CS, además de DRDY, que baja cuando hay una lectura lista. La sonda va en la regleta de tornillos verde con dos, tres o cuatro cables: dile a la biblioteca cuántos. Una conversión tarda unos 60 ms. Si la sonda se desconecta, el registro de fallos lo indica.

Va bien para termómetros precisos para hacer cerveza, cocinar, hornos y experimentos de ciencias.
