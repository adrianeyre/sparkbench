## title

Elige un inversor Schmitt

## summary

Cualquier inversor Schmitt, una resistencia y un condensador hacen un intermitente estable.

## complete

El inversor Schmitt hace un reloj. El condensador se carga a través de la resistencia hasta que la puerta cambia, y luego se descarga por ella hasta que la puerta vuelve a cambiar. El 74HCT14, el 74LS14 y el CD40106 hacen esto.

## step:add-chip

Hay un **LED** amarillo listo en la salida de la puerta. Añade un chip **inversor Schmitt** sobre el hueco central, junto al LED. Sirve cualquiera: un 74HCT14, un 74LS14 o un CD40106.

## step:add-timing

Añade una **resistencia** de 47 kΩ desde la salida de la puerta de vuelta a su entrada. Luego añade un **condensador** de 10 µF desde la entrada al lado −, con su pata + en la entrada. Pulsa **Ejecutar** y mira cómo parpadea el LED.

## hint:needs-gate

Arrastra el chip inversor Schmitt desde el cajón **Piezas** al hueco central.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:needs-resistor

Arrastra una resistencia desde el cajón **Piezas**.

## hint:needs-capacitor

Arrastra un condensador desde el cajón **Piezas**.

## hint:cap-not-on-input

La pata + del condensador debe unirse a la entrada de la puerta (Pin 1).

## hint:cap-minus

La pata − del condensador debe unirse al lado −.

## hint:keep-running

Déjalo funcionando un par de segundos para ver cómo parpadea.

## hint:never-on

El LED todavía no se ha encendido. Comprueba hacia dónde está puesto y que el chip tenga alimentación.

## hint:never-off

El LED se queda encendido. ¿Está el condensador en 10 µF y la resistencia en 47 kΩ, y la resistencia une la salida con la entrada?

## deeper:hysteresis

Cada puerta Schmitt tiene dos niveles de cambio, con un espacio entre ellos. Ese espacio evita que la salida vibre. Es lo que permite que una puerta, una resistencia y un condensador hagan un pulso limpio. Valores más grandes dan un parpadeo más lento.
