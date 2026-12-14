<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **receptor de 433 MHz** es la mitad que escucha del enlace de radio de 433 MHz. Cuando un transmisor de 433 MHz en la misma frecuencia envía, el receptor copia sus pulsos en su pin DATA, así que la placa receptora ve los mismos altos y bajos que hizo la placa emisora.

Es una placa verde alargada con cuatro pines: VCC, DATA, DATA y GND (los dos pines DATA están unidos). Necesita 5 V: por debajo de unos 4,5 V no oye nada. Su bobina verde con el núcleo de latón lo sintoniza, y su chip LM358 convierte la débil señal de radio en niveles lógicos limpios. Un cable de 17 cm en el agujero ANT ayuda.

Cuando nada está enviando, el receptor sube su ganancia al máximo y DATA parlotea con ruido aleatorio. Por eso un Programa usa la biblioteca RadioHead (`RH_ASK`): espera un patrón de inicio, decodifica el mensaje y comprueba su suma, así que el ruido se ignora. El emisor y el receptor deben usar la misma velocidad, por ejemplo 2000 bits por segundo. Va bien para timbres, mandos a distancia y balizas de sensores.
