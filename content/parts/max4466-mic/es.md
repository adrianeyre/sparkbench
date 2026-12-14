<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **módulo de micrófono MAX4466** es un micrófono electret con un pequeño amplificador cuya ganancia ajustas con un trimmer, de 25× a 125× (el ajuste **Ganancia**).

Sus tres pines son OUT, GND y VCC (2,4–5,5 V). OUT reposa en la mitad de la alimentación y sube y baja con el sonido, hasta los límites de la alimentación. Para medir lo fuerte que suena, lee OUT en un pin analógico muchas veces durante unos 50 ms y resta la lectura más pequeña de la más grande: es la oscilación de pico a pico.

Ajusta el **Nivel de sonido** (dB) y el **Tono del sonido** durante una ejecución. El simulador nunca usa el micrófono de tu ordenador.
