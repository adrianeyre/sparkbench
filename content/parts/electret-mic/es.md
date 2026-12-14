<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **cápsula de micrófono electret** es el diminuto micrófono redondo que hay dentro de muchos aparatos. Una membrana con carga permanente está sobre un transistor JFET cuyo drenador es la patilla +; la patilla − está unida a la carcasa metálica.

Necesita una resistencia de polarización, de unos 2,2 kΩ, de + a la alimentación. Entonces + queda un poco por debajo de la alimentación y oscila unos milivoltios con el sonido: muchísimo menos de lo que necesita un pin analógico, así que necesita un amplificador, como una etapa con transistor o un amplificador operacional, a través de un condensador. Si se conecta al revés, el JFET se daña.

Ajusta el **Nivel de sonido** (dB) y el **Tono del sonido** durante una ejecución.
