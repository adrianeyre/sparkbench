<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **ACS712** mide la corriente con el efecto Hall: la corriente pasa por una pista gruesa de cobre dentro del chip, y un sensor junto a ella mide el campo magnético que crea. La pista está aislada del resto del chip, así que el circuito medido queda separado de la placa.

La corriente pasa por el borne de tornillo, de **IP+** a **IP−**. La salida está a la mitad de la alimentación sin corriente y se mueve 185 mV por cada amperio: sube para la corriente en un sentido y baja para el otro. Una placa lo lee en un pin analógico.

Se usa para medir corrientes de hasta 5 A en monitores de motores y cargadores.
