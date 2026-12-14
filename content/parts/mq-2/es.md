<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **módulo sensor de gas MQ-2** detecta **humo** y gases inflamables como GLP, propano, metano e hidrógeno, de unos 200 a 10000 ppm. Es de la familia MQ: la misma placa y los mismos pines que el MQ-7 y el MQ-135, con su elemento sensor ajustado al humo y a los gases combustibles.

Dentro de la tapa de malla, un calentador calienta un elemento de óxido de estaño; cuando el gas lo toca, su resistencia baja y la tensión en AO sube. El calentador consume unos 150 mA a 5 V y necesita unos 20 segundos antes de que las lecturas signifiquen algo. DO pasa a bajo cuando AO supera el nivel fijado con el trimmer azul.

Es solo para aprender: nunca lo uses en lugar de una alarma de humo o de gas de verdad.
