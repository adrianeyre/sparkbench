## title

Leer la tensión de una pila

## summary

Un módulo sensor de tensión reduce la tensión de una pila para que una placa de 5 V pueda leerla. Añade un aviso de pila baja.

## complete

Tu vigilante de pila funciona. Dentro del módulo, dos resistencias dividen la tensión de la pila entre cinco, así que 9 V se convierten en 1,8 V en el pin S, que la placa puede leer en A0. El programa multiplica por cinco para imprimir la tensión real, y enciende el LED cuando baja de 7,5 V.

## step:add-led

El **módulo sensor de tensión** ya está en el Banco, conectado a la pila y al pin **A0** de la placa. Añade un **LED** rojo y una resistencia de 220 Ω para el aviso. La resistencia va del pin **D13** de la placa a la pata larga del LED. La pata corta va junto al cable negro. Pulsa **Ejecutar**. La pila está nueva, así que el LED sigue apagado.

## step:flatten-the-battery

Selecciona la pila y baja su **Tensión** a 6 V, como si se estuviera agotando. La placa imprime la nueva tensión y el LED se enciende.

## tip:flatten-the-battery

Selecciona la pila y luego baja su ajuste **Tensión** mientras el circuito funciona.

## hint:needs-led

Arrastra un **LED** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:s-not-on-a0

El Cable S del módulo debe llegar al pin **A0** de la placa. Ya está conectado: no lo muevas.

## hint:led-not-on-d13

La resistencia y el LED deben formar una cadena desde el pin **D13** de la placa hasta el cable negro. La pata larga del LED mira hacia la resistencia.

## hint:led-dark

El LED está encendido, pero la pila está nueva. Revisa las patas del LED.

## hint:led-lit-early

El LED está encendido, pero la pila está nueva. Revisa las patas del LED.

## hint:no-reading

La placa no ha impreso ninguna tensión. Pulsa **Ejecutar** y espera un momento.

## hint:led-lit

La corriente del LED todavía no es la correcta.

## hint:battery-still-good

El LED está apagado. Selecciona la pila y baja su **Tensión** por debajo de 7,5 V.

## deeper:divide-by-five

Las dos resistencias del módulo son de 30 kΩ y 7,5 kΩ. La pequeña se lleva una quinta parte de la tensión. Hasta 25 V dan hasta 5 V en S, así que el módulo lee hasta 25 V en una placa de 5 V. Nunca unas el + de una pila directamente a un pin de una placa.
