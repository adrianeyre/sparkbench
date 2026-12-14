<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **MOC3021** es un opto-TRIAC. Dentro del chip, un LED infrarrojo ilumina un diminuto TRIAC. Unos 15 mA por el LED disparan el TRIAC. No hay ningún cable entre las dos mitades, solo luz.

Es un chip de 6 pines, con un punto que marca el pin 1. El pin 1 es el ánodo del LED y el pin 2 su cátodo. Los pines 4 y 6 son el TRIAC. Los pines 3 y 5 no se usan. El LED necesita una resistencia en serie.

Úsalo para que un pin de una placa dispare un TRIAC más grande, como un BT136, que conmuta una lámpara de red. El hueco de luz mantiene la placa separada de la red.

En el Banco esto es una simulación, así que es seguro probarlo. Nunca trabajes con la red eléctrica real. Puede matar.
