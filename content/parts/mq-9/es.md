<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **módulo sensor de gas MQ-9** detecta **monóxido de carbono** y gases inflamables como el metano y el GLP. Es de la familia MQ: la misma placa y los mismos pines, con un elemento que reacciona al CO desde unos 10 ppm, menos de lo que alcanzan los demás miembros.

Dentro de la tapa de malla, un calentador calienta un elemento de óxido de estaño; cuando el gas lo toca, su resistencia baja y la tensión en AO sube. El calentador necesita 5 V y unos 30 segundos para calentarse. DO pasa a bajo cuando AO supera el nivel fijado con el trimmer azul.

Es solo para aprender: nunca lo uses en lugar de una alarma de monóxido de carbono de verdad.
