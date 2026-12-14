<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **sensor reflectivo** tiene un LED infrarrojo y un fototransistor uno junto al otro en un bloque negro, mirando los dos en la misma dirección. La luz del LED llega al transistor solo rebotando en algo que tiene delante. Una superficie blanca a pocos milímetros devuelve mucha luz; una negra, o una lejana, devuelve muy poca.

Tiene cuatro terminales: el ánodo (A) y el cátodo (K) del LED, y el colector (C) y el emisor (E) del transistor. No lleva resistencias propias. Pon una resistencia en serie con el LED (unos 220 Ω a 5 V) y una resistencia pull-up desde la alimentación al colector. La tensión del colector es entonces baja sobre una superficie blanca y alta sobre una negra. Funciona mejor a unos 2 a 3 mm de la superficie.

Es el sensor que hay dentro de la mayoría de módulos seguidores de línea, y se usa para seguir una línea, contar marcas en una rueda y detectar papel en una impresora.
