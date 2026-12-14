<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **teclado de membrana 4×4** es una lámina fina y flexible con 16 teclas: los dígitos 0 a 9, las letras A a D, * y #. Una cola de cinta termina en un conector de 8 vías, R1 a R4 y luego C1 a C4.

Las teclas están donde se cruzan 4 líneas de fila con 4 líneas de columna. Pulsar una tecla une su fila con su columna. No hay ningún chip dentro, así que un programa encuentra la tecla mediante **exploración**. Pone una columna en BAJO cada vez y lee qué fila baja con ella. La biblioteca Keypad lo hace por ti.

Si pulsas tres teclas que forman tres esquinas de un cuadrado, la cuarta esquina también puede parecer pulsada. Esto se llama **ghosting**. Los teclados reales lo hacen, y este también.

En el Banco, pulsa una tecla durante una ejecución para mantenerla apretada.
