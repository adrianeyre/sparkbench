## title

Escucha con auriculares

## summary

Los auriculares y los cascos son tan sensibles que basta una señal débil. Una resistencia protege al 555.

## complete

Puedes oír la nota en tus auriculares. La resistencia de 1 kΩ mantiene la corriente baja, unos 5 mA, que sobra para una bobina de auricular de 16 Ω. Un zumbador se quedaría callado con tan poco. Una bobina tan ligera suena incluso con un empujón pequeño.

## step:add-resistor

El temporizador 555 está listo y hace una nota. Añade una **resistencia** desde la salida del temporizador (pin 3) hasta una columna libre. Su valor de 1 kΩ es justo el adecuado.

## step:add-phones

Añade **auriculares** desde la pata libre de la resistencia hasta el raíl −. Un **auricular** también sirve. La pata + va a la resistencia. Pulsa **Ejecutar**.

## hint:needs-resistor

Arrastra una **resistencia** del cajón de **Piezas**. Su valor es 1 kΩ.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el cable que los une.

## hint:resistor-not-on-output

Una pata de la resistencia debe compartir columna con la salida del temporizador, el pin 3.

## hint:needs-phones

Arrastra **auriculares** o un **auricular** del cajón de **Piezas**.

## hint:phones-not-in-chain

La cadena debe ir así: pin 3, la resistencia, la pata + de los auriculares, la pata − de los auriculares, el raíl −.

## hint:keep-running

Deja el circuito funcionando un poco más.

## hint:no-sound

Apenas pasa corriente. Comprueba las patas de los auriculares y la resistencia.

## hint:stuck-on

Pasa corriente todo el tiempo. Comprueba que el temporizador tiene su condensador.

## deeper:sensitive-coil

Los auriculares son de 16 Ω y un auricular pequeño ronda los 32 Ω. Con la resistencia de 1 kΩ la corriente es

$$ I ≈ 4.5 V / (1000 + 16) Ω ≈ 4.4 mA $$

La tensión en los auriculares es de solo unos 70 mV. Una bobina tan ligera mueve un cono diminuto, que es todo lo que tu oído necesita.
