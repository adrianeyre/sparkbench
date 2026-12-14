<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **display de 7 segmentos de 4 dígitos** reúne cuatro dígitos en un bloque, con solo 12 pines. En esta versión de cátodo común, cada dígito tiene su propio pin común (D1 a D4), unido a los cátodos de sus ocho LED. Los pines de segmento (a a g y dp) los comparten los cuatro dígitos.

Así que no puedes encender los cuatro dígitos a la vez con números distintos. En lugar de eso hay que **multiplexar**: pon en bajo el pin de un dígito, pon los segmentos de su número, espera unos milisegundos y pasa al siguiente dígito. Si se hace lo bastante rápido, tu ojo mezcla los destellos y parece que los cuatro dígitos están encendidos. Esto se llama persistencia de la visión.

Pon una resistencia en cada pin de segmento, no en los pines de dígito, para que cada segmento reciba la misma corriente segura. Cada dígito solo está encendido una cuarta parte del tiempo, así que se ve un poco más tenue que un dígito suelto.

Se usa en relojes, temporizadores y contadores.
