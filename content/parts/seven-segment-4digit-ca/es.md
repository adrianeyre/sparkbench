<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **display de 7 segmentos de 4 dígitos** reúne cuatro dígitos en un bloque, con solo 12 pines. En esta versión de ánodo común, cada dígito tiene su propio pin común (D1 a D4), unido a los ánodos de sus ocho LED. Los pines de segmento (a a g y dp) los comparten los cuatro dígitos.

Esa es la diferencia con la versión de cátodo común: aquí un dígito se elige poniendo su pin en **alto**, y un segmento se enciende cuando su pin está en **bajo**. Un programa escrito para uno no mostrará lo correcto en el otro hasta que se inviertan los niveles.

Para mostrar cuatro dígitos distintos, hay que **multiplexar**: elige un dígito, pon sus segmentos, espera unos milisegundos y pasa al siguiente. Si se hace lo bastante rápido, tu ojo los mezcla en un número fijo. Pon una resistencia en cada pin de segmento.

Se usa en relojes, temporizadores y contadores.
