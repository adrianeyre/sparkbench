## title

Lee un joystick

## summary

Un joystick de pulgar son dos potenciómetros y un pulsador. Una placa lee dónde está la palanca.

## complete

La placa leyó tu palanca. En reposo, cada eje está cerca del centro, unos 512. Empujada hasta un extremo, lee unos 1023. La palanca son dos potenciómetros, uno para izquierda y derecha y otro para arriba y abajo. Pulsar la palanca hacia dentro es un botón.

## step:add-stick

Hay una placa de **microcontrolador** con un LED rojo y uno verde en la placa. Añade un **joystick**. Conecta sus pines VRx y VRy a los pines A0 y A1 de la placa, y su pin SW al pin 2. Conecta su pin **+5V** al pin 5V de la placa y su pin GND al cable negro.

## step:press-stick

Pulsa **Ejecutar** y abre el **Monitor Serie**. La placa imprime X e Y, ambos cerca de 512. Selecciona el joystick y usa **Mantener pulsado**. La placa añade la palabra «pressed».

## tip:press-stick

Pulsa **Ejecutar**. Abre el **Monitor Serie**. Pulsa la palanca hacia dentro.

## hint:needs-stick

Arrastra un **joystick** desde el cajón **Piezas** hasta el banco.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:vrx-not-on-a0

VRx del joystick debe unirse al pin A0 de la placa.

## hint:vry-not-on-a1

VRy del joystick debe unirse al pin A1 de la placa.

## hint:sw-not-on-pin

SW del joystick debe unirse al pin 2 de la placa.

## hint:vcc-not-on-5v

El pin +5V del joystick debe unirse al pin 5V de la placa.

## hint:gnd-not-to-minus

El pin GND del joystick debe unirse al cable negro.

## hint:press-not-seen

La placa no ha detectado la pulsación. Pulsa **Ejecutar**, luego selecciona el joystick y usa **Mantener pulsado**. Revisa los cinco cables.

## deeper:two-pots

Cada eje es un potenciómetro de 10 kΩ con la palanca sobre su cursor. Centrado, el cursor está a la mitad de la tensión de alimentación, así que la placa lee unos 512 de 1023. Empuja la palanca en un sentido y la tensión sube. Empújala en el otro y baja.
