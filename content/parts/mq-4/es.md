<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **módulo sensor de gas MQ-4** detecta **metano** (gas natural, CH₄), de unos 300 a 10000 ppm. Es de la familia MQ: la misma placa y los mismos pines, pero su elemento reacciona mucho más al metano que al alcohol o al humo, así que su curva es más plana que la del MQ-2.

Dentro de la tapa de malla, un calentador calienta un elemento de óxido de estaño; cuando el metano lo toca, su resistencia baja y la tensión en AO sube. El calentador necesita 5 V y unos 30 segundos para calentarse. DO pasa a bajo cuando AO supera el nivel fijado con el trimmer azul.

Es solo para aprender: nunca lo uses en lugar de una alarma de gas de verdad.
