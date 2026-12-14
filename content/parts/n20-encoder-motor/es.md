<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **motorreductor N20 con encoder** es un diminuto motor de CC con una caja de engranajes y un sensor que cuenta cuánto gira. Un imán en el motor pasa por dos sensores Hall, dando pulsos en los canales A y B: 3 por cada vuelta del motor, 300 por cada vuelta del eje de salida.

Contar los pulsos te dice cuánto ha girado una rueda, y comparar A con B te dice en qué sentido. El motor en sí necesita un controlador como el TB6612FNG.

Se usa para ruedas de robot que deben recorrer una distancia exacta.
